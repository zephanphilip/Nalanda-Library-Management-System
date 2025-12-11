const express = require('express');
const router = express.Router();
const borrowController = require('../controllers/borrowController');
const auth = require('../middlewares/auth');
const { permit } = require('../middlewares/roles');

/**
 * @swagger
 * tags:
 *   name: Borrow
 *   description: Borrowing system (borrow, return, history)
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Borrow:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         user:
 *           type: string
 *         book:
 *           type: string
 *         borrowDate:
 *           type: string
 *           format: date-time
 *         returnDate:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         dueDate:
 *           type: string
 *           format: date
 *           nullable: true
 *         status:
 *           type: string
 *           enum: [Borrowed, Returned]
 *
 *     BorrowRequest:
 *       type: object
 *       required:
 *         - bookId
 *       properties:
 *         bookId:
 *           type: string
 *           example: "65a7db0c32ff915e4d6f4b1c"
 *         dueDate:
 *           type: string
 *           format: date
 *           example: "2025-12-31"
 *
 *     ReturnRequest:
 *       type: object
 *       required:
 *         - borrowId
 *       properties:
 *         borrowId:
 *           type: string
 *           example: "65a7db0c32ff915e4d6f4b1c"
 */

/**
 * @swagger
 * /api/borrow/borrow:
 *   post:
 *     tags: [Borrow]
 *     summary: Borrow a book (Member or Admin)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/BorrowRequest'
 *     responses:
 *       201:
 *         description: Book borrowed successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Borrow'
 *       400:
 *         description: Book not available or missing data
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (not Member/Admin)
 */
router.post('/borrow', auth, permit('Member', 'Admin'), borrowController.borrowBook);

/**
 * @swagger
 * /api/borrow/return:
 *   post:
 *     tags: [Borrow]
 *     summary: Return a borrowed book
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ReturnRequest'
 *     responses:
 *       200:
 *         description: Book returned successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Borrow'
 *       400:
 *         description: Book already returned or invalid request
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (user not allowed to return this)
 *       404:
 *         description: Borrow record not found
 */
router.post('/return', auth, borrowController.returnBook);

/**
 * @swagger
 * /api/borrow/history:
 *   get:
 *     tags: [Borrow]
 *     summary: Get logged-in user's borrow history
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of user's borrow history
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Borrow'
 *       401:
 *         description: Unauthorized
 */
router.get('/history', auth, borrowController.myBorrowHistory);

module.exports = router;
