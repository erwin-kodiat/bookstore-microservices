package handlers

import (
	"database/sql"
	"fmt"
	"math"
	"net/http"
	"strconv"

	"bookstore/book-service/database"
	"bookstore/book-service/models"

	"github.com/gin-gonic/gin"
)

// GET /health
func Health(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"status": "ok"})
}

// GET /books?page=1&per_page=8
func GetBooks(c *gin.Context) {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	perPage, _ := strconv.Atoi(c.DefaultQuery("per_page", "8"))
	if page < 1 {
		page = 1
	}
	if perPage < 1 {
		perPage = 8
	}
	offset := (page - 1) * perPage

	var total int
	database.DB.QueryRow("SELECT COUNT(*) FROM books").Scan(&total)

	rows, err := database.DB.Query(
		"SELECT id, title, author, description, price, stock, cover_url, created_at, updated_at FROM books ORDER BY title LIMIT ? OFFSET ?",
		perPage, offset,
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	defer rows.Close()

	books := scanBooks(rows)
	pages := int(math.Ceil(float64(total) / float64(perPage)))

	c.JSON(http.StatusOK, gin.H{
		"books":    books,
		"total":    total,
		"page":     page,
		"per_page": perPage,
		"pages":    pages,
	})
}

// GET /books/all  — admin, all books sorted by title, no pagination
func GetAllBooks(c *gin.Context) {
	rows, err := database.DB.Query(
		"SELECT id, title, author, description, price, stock, cover_url, created_at, updated_at FROM books ORDER BY title",
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	defer rows.Close()

	c.JSON(http.StatusOK, scanBooks(rows))
}

// GET /books/stats
func GetStats(c *gin.Context) {
	var count int
	database.DB.QueryRow("SELECT COUNT(*) FROM books").Scan(&count)
	c.JSON(http.StatusOK, gin.H{"book_count": count})
}

// GET /books/:id
func GetBook(c *gin.Context) {
	id, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid book ID"})
		return
	}

	book, err := findByID(id)
	if err == sql.ErrNoRows {
		c.JSON(http.StatusNotFound, gin.H{"error": "Book not found"})
		return
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, book)
}

// POST /books
func CreateBook(c *gin.Context) {
	var input struct {
		Title       string  `json:"title" binding:"required"`
		Author      string  `json:"author" binding:"required"`
		Description string  `json:"description"`
		Price       float64 `json:"price" binding:"required,gt=0"`
		Stock       int     `json:"stock"`
		CoverURL    string  `json:"cover_url"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	result, err := database.DB.Exec(
		"INSERT INTO books (title, author, description, price, stock, cover_url) VALUES (?, ?, ?, ?, ?, ?)",
		input.Title, input.Author, input.Description, input.Price, input.Stock, input.CoverURL,
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	newID, _ := result.LastInsertId()
	book, _ := findByID(newID)
	c.JSON(http.StatusCreated, book)
}

// PUT /books/:id
func UpdateBook(c *gin.Context) {
	id, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid book ID"})
		return
	}

	var input struct {
		Title       string  `json:"title" binding:"required"`
		Author      string  `json:"author" binding:"required"`
		Description string  `json:"description"`
		Price       float64 `json:"price" binding:"required,gt=0"`
		Stock       int     `json:"stock"`
		CoverURL    string  `json:"cover_url"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	res, err := database.DB.Exec(
		"UPDATE books SET title=?, author=?, description=?, price=?, stock=?, cover_url=? WHERE id=?",
		input.Title, input.Author, input.Description, input.Price, input.Stock, input.CoverURL, id,
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	rows, _ := res.RowsAffected()
	if rows == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "Book not found"})
		return
	}

	book, _ := findByID(id)
	c.JSON(http.StatusOK, book)
}

// DELETE /books/:id
func DeleteBook(c *gin.Context) {
	id, err := strconv.ParseInt(c.Param("id"), 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid book ID"})
		return
	}

	res, err := database.DB.Exec("DELETE FROM books WHERE id=?", id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	rows, _ := res.RowsAffected()
	if rows == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "Book not found"})
		return
	}

	c.Status(http.StatusNoContent)
}

// POST /books/decrement-stock
// Atomically decrements stock for multiple books. Returns 409 if any has insufficient stock.
func DecrementStock(c *gin.Context) {
	var input struct {
		Items []struct {
			BookID   int64  `json:"book_id"`
			Quantity int    `json:"quantity"`
			Title    string `json:"title"`
		} `json:"items"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	tx, err := database.DB.Begin()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to begin transaction"})
		return
	}

	for _, item := range input.Items {
		res, err := tx.Exec(
			"UPDATE books SET stock = stock - ? WHERE id = ? AND stock >= ?",
			item.Quantity, item.BookID, item.Quantity,
		)
		if err != nil {
			tx.Rollback()
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		affected, _ := res.RowsAffected()
		if affected == 0 {
			tx.Rollback()
			c.JSON(http.StatusConflict, gin.H{"error": fmt.Sprintf("Insufficient stock for: %s", item.Title)})
			return
		}
	}

	if err := tx.Commit(); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to commit transaction"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"success": true})
}

// POST /books/restore-stock — compensating call if order insert fails
func RestoreStock(c *gin.Context) {
	var input struct {
		Items []struct {
			BookID   int64 `json:"book_id"`
			Quantity int   `json:"quantity"`
		} `json:"items"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	tx, err := database.DB.Begin()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to begin transaction"})
		return
	}

	for _, item := range input.Items {
		_, err := tx.Exec(
			"UPDATE books SET stock = stock + ? WHERE id = ?",
			item.Quantity, item.BookID,
		)
		if err != nil {
			tx.Rollback()
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
	}

	if err := tx.Commit(); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to commit transaction"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"success": true})
}

// ── Helpers ──────────────────────────────────────────────────────────────────

func findByID(id int64) (*models.Book, error) {
	row := database.DB.QueryRow(
		"SELECT id, title, author, description, price, stock, cover_url, created_at, updated_at FROM books WHERE id = ?",
		id,
	)
	book := &models.Book{}
	err := row.Scan(&book.ID, &book.Title, &book.Author, &book.Description,
		&book.Price, &book.Stock, &book.CoverURL, &book.CreatedAt, &book.UpdatedAt)
	if err != nil {
		return nil, err
	}
	return book, nil
}

func scanBooks(rows *sql.Rows) []models.Book {
	var books []models.Book
	for rows.Next() {
		var b models.Book
		rows.Scan(&b.ID, &b.Title, &b.Author, &b.Description,
			&b.Price, &b.Stock, &b.CoverURL, &b.CreatedAt, &b.UpdatedAt)
		books = append(books, b)
	}
	if books == nil {
		books = []models.Book{}
	}
	return books
}
