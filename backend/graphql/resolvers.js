const Book = require('../models/Book');
const User = require('../models/User');
const Borrow = require('../models/Borrow');
const { signAndEncrypt, decryptAndVerify } = require('../utils/tokenUtil');

const resolvers = {
  Query: {
    me: async (_, __, { req }) => {
      if (!req.user) return null;
      return req.user;
    },
    books: async (_, { page = 1, limit = 10, author, genre, title },{ req }) => {
      if(!req.user) throw new Error('Unauthorized');
      const query = {};
      if (author) query.author = new RegExp(author, 'i');
      if (genre) query.genre = new RegExp(genre, 'i');
      if (title) query.title = new RegExp(title, 'i');
      const skip = (page - 1) * limit;
      const data = await Book.find(query).skip(skip).limit(limit);
      const total = await Book.countDocuments(query);
      return { data, page, limit, total };
    },
    book: async (_, { id }) => Book.findById(id),
    myBorrowHistory: async (_, __, { req }) => {
      if(!req.user) throw new Error('Unauthorized');
      return Borrow.find({ user: req.user._id }).populate('book').sort({ borrowDate: -1 });
    },
    mostBorrowedBooks: async (_, { limit = 10 }, { req }) => {
      if(!req.user || req.user.role !== 'Admin') throw new Error('Forbidden');
      const pipeline = [
        { $group: { _id: '$book', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: limit },
        { $lookup: { from: 'books', localField: '_id', foreignField: '_id', as: 'book' } },
        { $unwind: '$book' },
        { $project: { _id: 0, bookId: '$_id', title: '$book.title', author: '$book.author', isbn: '$book.isbn', count: 1 } }
      ];
      return Borrow.aggregate(pipeline);
    },
    activeMembers: async (_, { limit = 10 }, { req }) => {
      if(!req.user || req.user.role !== 'Admin') throw new Error('Forbidden');
      const pipeline = [
        { $group: { _id: '$user', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: limit },
        { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
        { $unwind: '$user' },
        { $project: { _id: 0, userId: '$_id', name: '$user.name', email: '$user.email', count: 1 } }
      ];
      return Borrow.aggregate(pipeline);
    },
    availability: async (_, __, { req }) => {
      if(!req.user || req.user.role !== 'Admin') throw new Error('Forbidden');
      const totalBooksAgg = await Book.aggregate([{ $group: { _id: null, totalCopies: { $sum: '$copies' }, countBooks: { $sum: 1 } } }]);
      const borrowedAgg = await Borrow.aggregate([{ $match: { status: 'Borrowed' } }, { $group: { _id: null, borrowedCount: { $sum: 1 } } }]);
      const totalCopies = totalBooksAgg[0] ? totalBooksAgg[0].totalCopies : 0;
      const totalBooks = totalBooksAgg[0] ? totalBooksAgg[0].countBooks : 0;
      const borrowedCount = borrowedAgg[0] ? borrowedAgg[0].borrowedCount : 0;
      const available = totalCopies - borrowedCount;
      return { totalBooks, totalCopies, borrowedCount, available };
    }
  },

  Mutation: {
    register: async (_, { name, email, password, role }) => {
      const exists = await User.findOne({ email });
      if (exists) throw new Error('Email already registered');
      const user = new User({ name, email, password, role: role || 'Member' });
      await user.save();
      const token = signAndEncrypt({ id: user._id, role: user.role });
      return { user: { id: user._id, name: user.name, email: user.email, role: user.role }, token };
    },
    login: async (_, { email, password }) => {
      const user = await User.findOne({ email });
      if(!user) throw new Error('Invalid credentials');
      const match = await user.comparePassword(password);
      if(!match) throw new Error('Invalid credentials');
      const token = signAndEncrypt({ id: user._id, role: user.role });
      return { user: { id: user._id, name: user.name, email: user.email, role: user.role }, token };
    },
    addBook: async (_, args, { req }) => {
      if(!req.user || req.user.role !== 'Admin') throw new Error('Forbidden');
      const { title, author, isbn, publicationDate, genre, copies } = args;
      const exists = await Book.findOne({ isbn });
      if (exists) throw new Error('Book with ISBN already exists');
      const book = new Book({ title, author, isbn, publicationDate, genre, copies: copies || 1 });
      await book.save();
      return book;
    },
    updateBook: async (_, { id, ...input }, { req }) => {
      if(!req.user || req.user.role !== 'Admin') throw new Error('Forbidden');
      const book = await Book.findByIdAndUpdate(id, input, { new: true });
      if(!book) throw new Error('Book not found');
      return book;
    },
    deleteBook: async (_, { id }, { req }) => {
      if(!req.user || req.user.role !== 'Admin') throw new Error('Forbidden');
      const book = await Book.findByIdAndDelete(id);
      if(!book) throw new Error('Book not found');
      return 'Book deleted';
    },
    borrowBook: async (_, { bookId, dueDate }, { req }) => {
      if(!req.user) throw new Error('Unauthorized');
      const book = await Book.findById(bookId);
      if(!book) throw new Error('Book not found');
      if(book.copies <= 0) throw new Error('No copies available');
      book.copies -= 1;
      await book.save();
      const borrow = new Borrow({ user: req.user._id, book: bookId, dueDate });
      await borrow.save();
      return borrow.populate('book').populate('user');
    },
    returnBook: async (_, { borrowId }, { req }) => {
      if(!req.user) throw new Error('Unauthorized');
      const borrow = await Borrow.findById(borrowId).populate('book');
      if(!borrow) throw new Error('Borrow record not found');
      if(String(borrow.user) !== String(req.user._id) && req.user.role !== 'Admin') throw new Error('Forbidden');
      if(borrow.status === 'Returned') throw new Error('Already returned');
      borrow.returnDate = new Date();
      borrow.status = 'Returned';
      await borrow.save();
      const book = await Book.findById(borrow.book._id);
      book.copies += 1;
      await book.save();
      return borrow;
    }
  },

  // resolving nested fields for Borrow
  Borrow: {
    user: async (parent) => await User.findById(parent.user).select('-password'),
    book: async (parent) => await Book.findById(parent.book)
  }
};

module.exports = resolvers;