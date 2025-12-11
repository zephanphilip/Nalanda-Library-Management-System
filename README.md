# Nalanda Library Management System - Backend

Tech: Node.js, Express, MongoDB (Mongoose), GraphQL (Apollo Server), JWT + AES encryption

## Live Links
- Swagger docs: `https://nalanda-library-management-system-uehy.onrender.com/api/docs`
- GraphQL Playground (Apollo): `https://nalanda-library-management-system-uehy.onrender.com/graphql` 

- Example Admin User Credentials: email: `admin@test.local`, password: `admin123`
- Example Member User Credentials: email: `james@test.com`, password: `james123`

## Setup to run Locally

1. Clone the repository
2. `cd backend`
3. create .env and update values:
   - `MONGODB_URI`
   - `JWT_SECRET` (strong random string)
   - `AES_SECRET` (exactly 32 characters)
4. Install: 
`npm install`
5. Optional - You can seed Admin user and Books Datas. 
To seed Admin user : `node seed.js` -> email : `admin@test.local` password `admin123`. 
To seed sample book datas : `node seedBooks.js`
6. Start server: 
`npm run dev`
Server runs on `http://localhost:4000` (default).

7. Swagger docs:
`http://localhost:4000/api/docs`

8. GraphQL Playground (Apollo):
`http://localhost:4000/graphql`

## Authentication
- Login/Register endpoints return an encrypted JWT (`token`).
- Use in `Authorization: Bearer <token>` header for REST and GraphQL.

## API list
Refer to the project routes and GraphQL schema in `/graphql/schema.js` for details.
REST endpoints:
- `POST /api/auth/register` — register
- `POST /api/auth/login` — login
- `GET /api/users` — admin list users
- `GET /api/books` — list books (auth)
- `POST /api/books` — add (admin)
- `PUT /api/books/:id` — update (admin)
- `DELETE /api/books/:id` — delete (admin)
- `POST /api/borrow/borrow` — borrow book
- `POST /api/borrow/return` — return book
- `GET /api/borrow/history` — user history
- `GET /api/reports/most-borrowed` — admin
- `GET /api/reports/active-members` — admin
- `GET /api/reports/availability` — admin

GraphQL queries/mutations:

- Register: 
    mutation {
    register(
        name: "Alice"
        email: "alice@example.com"
        password: "password123"
        role: Member
    ) {
        token
        user {
        id
        name
        email
        role
        }
    }
    }

- Login:
    mutation {
    login(
        email: "alice@example.com"
        password: "password123"
    ) {
        token
        user {
        id
        name
        role
        }
    }
    }

- Add Book
    mutation {
    addBook(
        title: "Clean Code"
        author: "Robert Martin"
        isbn: "9780132350884"
        publicationDate: "2008-08-01"
        genre: "Programming"
        copies: 5
    ) {
        id
        title
    }
    }

- Update Book
    mutation {
    updateBook(
        id: "BOOK_ID_HERE"
        title: "Clean Code - Updated"
    ) {
        id
        title
        author
    }
    }

- Delete Book
    mutation {
    deleteBook(id: "BOOK_ID_HERE")
    }

- List Books
    {
    books(page: 1, limit: 10, genre: "Programming") {
        data {
        id
        title
        author
        }
        total
    }
    }

- Borrow Book
    mutation {
    borrowBook(
        bookId: "BOOK_ID_HERE"
        dueDate: "2025-12-30"
    ) {
        id
        status
        book {
        title
        }
    }
    }

- Return Book
    mutation {
    returnBook(
        borrowId: "BORROW_ID_HERE"
    ) {
        id
        status
        returnDate
    }
    }

- Borrow History
    {
    myBorrowHistory {
        id
        status
        book {
        title
        }
    }
    }

- Most Borrowed Books
    {
    mostBorrowedBooks(limit: 5) {
        title
        author
        count
    }
    }

- Active Members
    {
    activeMembers(limit: 5) {
        name
        email
        count
    }
    }

- Availability Summary
    {
    availability {
        totalBooks
        totalCopies
        borrowedCount
        available
    }
    }

## Aggregations and reports
- Most borrowed books: MongoDB aggregation groups Borrow documents by `book` and sorts by count.
- Active members: group by `user` and sort by count.
- Availability summary: aggregates Book copies and Borrowed counts.

## Notes & Security
- JWT is signed using `JWT_SECRET` and additionally AES-encrypted with `AES_SECRET`. Keep secrets safe.
- Passwords hashed with bcrypt.
- Role-based access control with `Admin` / `Member`.

## Special Note
I prioritized timely completion of all required tasks. The optional items BitBucket and AWS were not included so I could focus on delivering the core requirements before the deadline (completed within a day). I implemented Swagger documentation for the APIs, added a due date feature for borrowed books, and also deployed the application on Render.com.
