const Book = require('../models/Book');

exports.addBook = async (req, res) => {
  try {
    const { title, author, isbn, publicationDate, genre, copies } = req.body;
    if (!title || !author || !isbn) return res.status(400).json({ message: 'title, author and isbn required' });
    const exists = await Book.findOne({ isbn });
    if (exists) return res.status(400).json({ message: 'Book with ISBN already exists' });
    const book = new Book({ title, author, isbn, publicationDate, genre, copies: copies || 1 });
    await book.save();
    res.status(201).json(book);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateBook = async (req, res) => {
  try {
    const book = await Book.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if(!book) return res.status(404).json({ message: 'Book not found' });
    res.json(book);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteBook = async (req, res) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if(!book) return res.status(404).json({ message: 'Book not found' });
    res.json({ message: 'Book deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.listBooks = async (req, res) => {
  try {
    const { page = 1, limit = 10, author, genre, title } = req.query;
    const query = {};
    if (author) query.author = new RegExp(author, 'i');
    if (genre) query.genre = new RegExp(genre, 'i');
    if (title) query.title = new RegExp(title, 'i');

    const skip = (Number(page) - 1) * Number(limit);
    const books = await Book.find(query).skip(skip).limit(Number(limit));
    const total = await Book.countDocuments(query);
    res.json({ data: books, page: Number(page), limit: Number(limit), total });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
