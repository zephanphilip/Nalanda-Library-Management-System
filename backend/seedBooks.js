// seedBooks.js
require('dotenv').config();
const mongoose = require('mongoose');
const Book = require('./models/Book');
const connectDB = require('./config/db');

const MONGODB_URI = process.env.MONGODB_URI;

const sampleBooks = [
  {
    title: "Clean Code",
    author: "Robert C. Martin",
    isbn: "9780132350884",
    publicationDate: "2008-08-01",
    genre: "Programming",
    copies: 5
  },
  {
    title: "The Pragmatic Programmer",
    author: "Andrew Hunt / David Thomas",
    isbn: "9780201616224",
    publicationDate: "1999-10-30",
    genre: "Programming",
    copies: 3
  },
  {
    title: "Design Patterns",
    author: "Erich Gamma et al.",
    isbn: "9780201633610",
    publicationDate: "1994-10-31",
    genre: "Software Engineering",
    copies: 4
  },
  {
    title: "JavaScript: The Good Parts",
    author: "Douglas Crockford",
    isbn: "9780596517748",
    publicationDate: "2008-05-15",
    genre: "Programming",
    copies: 2
  },
  {
    title: "Eloquent JavaScript",
    author: "Marijn Haverbeke",
    isbn: "9781593279509",
    publicationDate: "2018-12-04",
    genre: "Programming",
    copies: 6
  },
  {
    title: "You Don't Know JS Yet",
    author: "Kyle Simpson",
    isbn: "9781098115215",
    publicationDate: "2020-01-01",
    genre: "Programming",
    copies: 5
  },
  {
    title: "Atomic Habits",
    author: "James Clear",
    isbn: "9780735211292",
    publicationDate: "2018-10-16",
    genre: "Self Help",
    copies: 10
  },
  {
    title: "Deep Work",
    author: "Cal Newport",
    isbn: "9781455586691",
    publicationDate: "2016-01-05",
    genre: "Productivity",
    copies: 7
  }
];

const seedBooks = async () => {
  try {
    await connectDB(MONGODB_URI);

    console.log("Deleting old books...");
    await Book.deleteMany({});

    console.log("Inserting sample books...");
    await Book.insertMany(sampleBooks);

    console.log("Books seeded successfully!");
    process.exit();
  } catch (err) {
    console.error("Error seeding books:", err.message);
    process.exit(1);
  }
};

seedBooks();
