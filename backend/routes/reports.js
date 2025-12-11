const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const auth = require('../middlewares/auth');
const { permit } = require('../middlewares/roles');

/**
 * @swagger
 * tags:
 *   name: Reports
 *   description: Admin-only analytics & aggregation reports
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     MostBorrowedBook:
 *       type: object
 *       properties:
 *         bookId:
 *           type: string
 *           example: "65a7fb9232ee120cf8d47a13"
 *         title:
 *           type: string
 *           example: "Clean Code"
 *         author:
 *           type: string
 *           example: "Robert C. Martin"
 *         isbn:
 *           type: string
 *           example: "9780132350884"
 *         count:
 *           type: integer
 *           example: 12
 *
 *     ActiveMember:
 *       type: object
 *       properties:
 *         userId:
 *           type: string
 *         name:
 *           type: string
 *           example: "John Doe"
 *         email:
 *           type: string
 *           example: "john@example.com"
 *         count:
 *           type: integer
 *           example: 7
 *
 *     Availability:
 *       type: object
 *       properties:
 *         totalBooks:
 *           type: integer
 *           example: 100
 *         totalCopies:
 *           type: integer
 *           example: 320
 *         borrowedCount:
 *           type: integer
 *           example: 78
 *         available:
 *           type: integer
 *           example: 242
 */

/**
 * @swagger
 * /api/reports/most-borrowed:
 *   get:
 *     tags: [Reports]
 *     summary: Get list of most borrowed books (Admin only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Number of results to return (default = 10)
 *     responses:
 *       200:
 *         description: Most borrowed books returned successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: "#/components/schemas/MostBorrowedBook"
 *       401:
 *         description: Unauthorized (invalid or missing token)
 *       403:
 *         description: Forbidden (Admin only)
 */
router.get('/most-borrowed', auth, permit('Admin'), reportController.mostBorrowedBooks);

/**
 * @swagger
 * /api/reports/active-members:
 *   get:
 *     tags: [Reports]
 *     summary: Get most active members based on borrowing activity (Admin only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Number of results to return (default = 10)
 *     responses:
 *       200:
 *         description: Active members returned successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: "#/components/schemas/ActiveMember"
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
router.get('/active-members', auth, permit('Admin'), reportController.activeMembers);

/**
 * @swagger
 * /api/reports/availability:
 *   get:
 *     tags: [Reports]
 *     summary: Get overall book availability (Admin only)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Availability summary returned successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/Availability"
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
router.get('/availability', auth, permit('Admin'), reportController.bookAvailability);

module.exports = router;
