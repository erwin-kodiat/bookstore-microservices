package seed

import (
	"database/sql"
	"log"
)

type bookData struct {
	Title       string
	Author      string
	Description string
	Price       float64
	Stock       int
	CoverURL    string
}

func SeedBooks(db *sql.DB) {
	var count int
	db.QueryRow("SELECT COUNT(*) FROM books").Scan(&count)
	if count > 0 {
		log.Println("Books already seeded, skipping")
		return
	}

	books := []bookData{
		{
			Title:  "The Pragmatic Programmer",
			Author: "David Thomas, Andrew Hunt",
			Description: "Your journey to mastery. This classic book teaches you the pragmatic approach to software development: writing code that is clean, flexible, and long-lived. From personal responsibility to career development, to architectural techniques for keeping your code flexible and easy to adapt.",
			Price:    34.99,
			Stock:    50,
			CoverURL: "https://covers.openlibrary.org/b/isbn/020161622X-M.jpg",
		},
		{
			Title:  "Clean Code",
			Author: "Robert C. Martin",
			Description: "A handbook of agile software craftsmanship. Even bad code can function. But if code isn't clean, it can bring a development organization to its knees. This book is packed full of real-world case studies that show the author's techniques in action.",
			Price:    29.99,
			Stock:    40,
			CoverURL: "https://covers.openlibrary.org/b/isbn/0132350882-M.jpg",
		},
		{
			Title:  "Design Patterns: Elements of Reusable Object-Oriented Software",
			Author: "Erich Gamma, Richard Helm, Ralph Johnson, John Vlissides",
			Description: "The Gang of Four's seminal work on software design patterns. Captures 23 design solutions to recurring design problems. Essential reading for every serious software developer.",
			Price:    44.99,
			Stock:    30,
			CoverURL: "https://covers.openlibrary.org/b/isbn/0201633612-M.jpg",
		},
		{
			Title:  "You Don't Know JS: Up & Going",
			Author: "Kyle Simpson",
			Description: "It's easy to learn parts of JavaScript, but much harder to learn it completely or even sufficiently, whether you are new to the language or have used it for years. With the You Don't Know JS book series, you'll get a more complete understanding of JavaScript.",
			Price:    24.99,
			Stock:    60,
			CoverURL: "https://covers.openlibrary.org/b/isbn/9781491924464-M.jpg",
		},
		{
			Title:  "The Linux Command Line",
			Author: "William E. Shotts Jr.",
			Description: "A complete introduction to the world of the Linux command line. Covering everything from basic terminal navigation to shell scripting, this book will give you the skills you need to be productive in Linux.",
			Price:    19.99,
			Stock:    45,
			CoverURL: "https://covers.openlibrary.org/b/isbn/1593273894-M.jpg",
		},
		{
			Title:  "Structure and Interpretation of Computer Programs",
			Author: "Harold Abelson, Gerald Jay Sussman",
			Description: "MIT's foundational computer science textbook. SICP teaches core computer science concepts using the Scheme programming language. It has profoundly influenced a generation of programmers and remains essential reading.",
			Price:    49.99,
			Stock:    20,
			CoverURL: "https://covers.openlibrary.org/b/isbn/0262011530-M.jpg",
		},
		{
			Title:  "Introduction to Algorithms",
			Author: "Thomas H. Cormen, Charles E. Leiserson, Ronald L. Rivest, Clifford Stein",
			Description: "The definitive reference on algorithms, used in universities worldwide. This internationally acclaimed textbook provides a comprehensive introduction to the modern study of computer algorithms.",
			Price:    79.99,
			Stock:    25,
			CoverURL: "https://covers.openlibrary.org/b/isbn/0262033844-M.jpg",
		},
		{
			Title:  "Refactoring: Improving the Design of Existing Code",
			Author: "Martin Fowler",
			Description: "Refactoring is about improving the design of existing code. It is the process of changing a software system in such a way that it does not alter the external behavior of the code yet improves its internal structure.",
			Price:    39.99,
			Stock:    35,
			CoverURL: "https://covers.openlibrary.org/b/isbn/0201485672-M.jpg",
		},
		{
			Title:  "The Mythical Man-Month",
			Author: "Frederick P. Brooks Jr.",
			Description: "Few books on software project management have been as influential and timeless as The Mythical Man-Month. Brooks draws on his experience as project manager for the IBM System/360 computer family and then for OS/360.",
			Price:    29.99,
			Stock:    28,
			CoverURL: "https://covers.openlibrary.org/b/isbn/0201835959-M.jpg",
		},
		{
			Title:  "Code Complete",
			Author: "Steve McConnell",
			Description: "Widely considered one of the best practical guides to programming, Steve McConnell's original CODE COMPLETE has been helping developers write better software for more than a decade. Now this classic book has been fully updated and revised with leading-edge practices.",
			Price:    44.99,
			Stock:    32,
			CoverURL: "https://covers.openlibrary.org/b/isbn/0735619670-M.jpg",
		},
	}

	stmt, err := db.Prepare(`
		INSERT INTO books (title, author, description, price, stock, cover_url)
		VALUES (?, ?, ?, ?, ?, ?)
	`)
	if err != nil {
		log.Fatalf("Failed to prepare seed statement: %v", err)
	}
	defer stmt.Close()

	for _, b := range books {
		_, err := stmt.Exec(b.Title, b.Author, b.Description, b.Price, b.Stock, b.CoverURL)
		if err != nil {
			log.Printf("Failed to seed book '%s': %v", b.Title, err)
		}
	}

	log.Println("Seeded 10 books successfully")
}
