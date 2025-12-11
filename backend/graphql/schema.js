const { gql } = require('apollo-server-express');

const typeDefs = gql`
  scalar Date

  enum Role { Admin Member }

  type User {
    id: ID!
    name: String!
    email: String!
    role: Role!
    createdAt: Date
  }

  type Book {
    id: ID!
    title: String!
    author: String!
    isbn: String!
    publicationDate: Date
    genre: String
    copies: Int
    createdAt: Date
  }

  type Borrow {
    id: ID!
    user: User!
    book: Book!
    borrowDate: Date
    returnDate: Date
    dueDate: Date
    status: String
  }

  type TokenResponse {
    user: User!
    token: String!
  }

  type Query {
    me: User
    books(page:Int, limit:Int, author:String, genre:String, title:String): BookList!
    book(id: ID!): Book
    myBorrowHistory: [Borrow!]
    mostBorrowedBooks(limit:Int): [MostBorrowedBook!]
    activeMembers(limit:Int): [ActiveMember!]
    availability: Availability!
  }

  type BookList {
    data: [Book!]!
    page: Int
    limit: Int
    total: Int
  }

  type MostBorrowedBook { bookId: ID!, title: String!, author: String!, isbn: String!, count: Int! }
  type ActiveMember { userId: ID!, name: String!, email: String!, count: Int! }
  type Availability { totalBooks: Int!, totalCopies: Int!, borrowedCount: Int!, available: Int! }

  type Mutation {
    register(name: String!, email: String!, password: String!, role: Role): TokenResponse!
    login(email: String!, password: String!): TokenResponse!
    addBook(title:String!, author:String!, isbn:String!, publicationDate:Date, genre:String, copies:Int): Book!
    updateBook(id:ID!, title:String, author:String, isbn:String, publicationDate:Date, genre:String, copies:Int): Book!
    deleteBook(id:ID!): String!
    borrowBook(bookId:ID!, dueDate:Date): Borrow!
    returnBook(borrowId:ID!): Borrow!
  }
`;

module.exports = typeDefs;
