const Borrow = require('../models/Borrow');
const Book = require('../models/Book');

exports.borrowBook = async (req, res) => {
  try {
    const userId = req.user._id;
    const { bookId, dueDate } = req.body;
    if(!bookId) return res.status(400).json({ message: 'bookId required' });

    const book = await Book.findById(bookId);
    if(!book) return res.status(404).json({ message: 'Book not found' });
    if(book.copies <= 0) return res.status(400).json({ message: 'No copies available' });

    // decrement copies
    book.copies -= 1;
    await book.save();

    const borrow = new Borrow({
      user: userId,
      book: bookId,
      dueDate: dueDate ? new Date(dueDate) : undefined
    });
    await borrow.save();
    res.status(201).json(borrow);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.returnBook = async (req, res) => {
  try {
    const userId = req.user._id;
    const { borrowId } = req.body;
    if(!borrowId) return res.status(400).json({ message: 'borrowId required' });

    const borrow = await Borrow.findById(borrowId).populate('book');
    if(!borrow) return res.status(404).json({ message: 'Borrow record not found' });
    if(String(borrow.user) !== String(userId) && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Not allowed to return this book' });
    }
    if(borrow.status === 'Returned') return res.status(400).json({ message: 'Already returned' });

    // update
    borrow.returnDate = new Date();
    borrow.status = 'Returned';
    await borrow.save();

    // increment book copies
    const book = await Book.findById(borrow.book._id);
    book.copies += 1;
    await book.save();

    res.json(borrow);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.myBorrowHistory = async (req, res) => {
  try {
    const userId = req.user._id;
    const history = await Borrow.find({ user: userId }).populate('book').sort({ borrowDate: -1 });
    res.json(history);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
