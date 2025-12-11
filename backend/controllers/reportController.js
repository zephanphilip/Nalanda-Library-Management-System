const Borrow = require('../models/Borrow');
const Book = require('../models/Book');
const User = require('../models/User');

// Most borrowed books 
exports.mostBorrowedBooks = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const pipeline = [
      { $group: { _id: '$book', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: limit },
      {
        $lookup: {
          from: 'books',
          localField: '_id',
          foreignField: '_id',
          as: 'book'
        }
      },
      { $unwind: '$book' },
      { $project: { _id: 0, bookId: '$_id', title: '$book.title', author: '$book.author', isbn: '$book.isbn', count: 1 } }
    ];
    const result = await Borrow.aggregate(pipeline);
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Active members by borrow count
exports.activeMembers = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const pipeline = [
      { $group: { _id: '$user', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: limit },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' },
      { $project: { _id: 0, userId: '$_id', name: '$user.name', email: '$user.email', count: 1 } }
    ];
    const result = await Borrow.aggregate(pipeline);
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Book availability summary
exports.bookAvailability = async (req, res) => {
  try {
    // total books (sum of copies) vs currently borrowed (count of borrowed)
    const totalBooksAgg = await Book.aggregate([{ $group: { _id: null, totalCopies: { $sum: '$copies' }, countBooks: { $sum: 1 } } }]);
    const borrowedAgg = await Borrow.aggregate([
      { $match: { status: 'Borrowed' } },
      { $group: { _id: null, borrowedCount: { $sum: 1 } } }
    ]);
    const totalCopies = totalBooksAgg[0] ? totalBooksAgg[0].totalCopies : 0;
    const totalBooks = totalBooksAgg[0] ? totalBooksAgg[0].countBooks : 0;
    const borrowedCount = borrowedAgg[0] ? borrowedAgg[0].borrowedCount : 0;
    const available = totalCopies - borrowedCount;
    res.json({ totalBooks, totalCopies, borrowedCount, available });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
