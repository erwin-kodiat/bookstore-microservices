package main

import (
	"log"
	"os"

	"bookstore/book-service/database"
	"bookstore/book-service/handlers"
	"bookstore/book-service/seed"

	"github.com/gin-gonic/gin"
)

func main() {
	// Initialize database
	database.Init()

	// Seed books if table is empty
	seed.SeedBooks(database.DB)

	port := os.Getenv("PORT")
	if port == "" {
		port = "8002"
	}

	r := gin.Default()

	// Health check
	r.GET("/health", handlers.Health)

	// Book routes — order matters: specific paths before parameterized ones
	r.GET("/books", handlers.GetBooks)
	r.GET("/books/all", handlers.GetAllBooks)
	r.GET("/books/stats", handlers.GetStats)
	r.POST("/books/decrement-stock", handlers.DecrementStock)
	r.POST("/books/restore-stock", handlers.RestoreStock)
	r.GET("/books/:id", handlers.GetBook)
	r.POST("/books", handlers.CreateBook)
	r.PUT("/books/:id", handlers.UpdateBook)
	r.DELETE("/books/:id", handlers.DeleteBook)

	log.Printf("Book service starting on port %s", port)
	if err := r.Run(":" + port); err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}
}
