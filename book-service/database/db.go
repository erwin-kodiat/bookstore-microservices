package database

import (
	"database/sql"
	"log"
	"os"

	_ "github.com/mattn/go-sqlite3"
)

var DB *sql.DB

func Init() {
	dbPath := os.Getenv("DATABASE_PATH")
	if dbPath == "" {
		dbPath = "./data/books.db"
	}

	var err error
	DB, err = sql.Open("sqlite3", dbPath+"?_journal_mode=WAL&_foreign_keys=on")
	if err != nil {
		log.Fatalf("Failed to open database: %v", err)
	}

	DB.SetMaxOpenConns(1) // SQLite supports only one writer

	if err = DB.Ping(); err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}

	createTables()
	log.Println("Database initialized successfully")
}

func createTables() {
	_, err := DB.Exec(`
		CREATE TABLE IF NOT EXISTS books (
			id          INTEGER PRIMARY KEY AUTOINCREMENT,
			title       TEXT    NOT NULL,
			author      TEXT    NOT NULL,
			description TEXT    NOT NULL DEFAULT '',
			price       REAL    NOT NULL,
			stock       INTEGER NOT NULL DEFAULT 0,
			cover_url   TEXT    NOT NULL DEFAULT '',
			created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
			updated_at  TEXT    NOT NULL DEFAULT (datetime('now'))
		);

		CREATE TRIGGER IF NOT EXISTS books_updated_at
			AFTER UPDATE ON books
			FOR EACH ROW
			BEGIN
				UPDATE books SET updated_at = datetime('now') WHERE id = OLD.id;
			END;
	`)
	if err != nil {
		log.Fatalf("Failed to create tables: %v", err)
	}
}
