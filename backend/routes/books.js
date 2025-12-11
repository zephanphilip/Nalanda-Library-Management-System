const express = require('express');
const router = express.Router();
const bookController = require('../controllers/bookController');
const auth = require('../middlewares/auth');
const { permit } = require('../middlewares/roles');

/**
 * @swagger
 * tags:
 *   name: Books
 *   description: Book management and listing
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Book:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "64a7f8b2e1f4c9d0a1b2c3d4"
 *         title:
 *           type: string
 *           example: "Clean Code"
 *         author:
 *           type: string
 *           example: "Robert C. Martin"
 *         isbn:
 *           type: string
 *           example: "9780132350884"
 *         publicationDate:
 *           type: string
 *           format: date
 *           example: "2008-08-01"
 *         genre:
 *           type: string
 *           example: "Programming"
 *         copies:
 *           type: integer
 *           example: 5
 *         createdAt:
 *           type: string
 *           format: date-time
 *     BookCreate:
 *       type: object
 *       required:
 *         - title
 *         - author
 *         - isbn
 *       properties:
 *         title:
 *           type: string
 *           example: "Clean Code"
 *         author:
 *           type: string
 *           example: "Robert C. Martin"
 *         isbn:
 *           type: string
 *           example: "9780132350884"
 *         publicationDate:
 *           type: string
 *           format: date
 *         genre:
 *           type: string
 *         copies:
 *           type: integer
 *           example: 3
 *     BookUpdate:
 *       type: object
 *       properties:
 *         title:
 *           type: string
 *         author:
 *           type: string
 *         isbn:
 *           type: string
 *         publicationDate:
 *           type: string
 *           format: date
 *         genre:
 *           type: string
 *         copies:
 *           type: integer
 */

/**
 * @swagger
 * /api/books:
 *   post:
 *     tags: [Books]
 *     summary: Add a new book (Admin only)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/BookCreate'
 *     responses:
 *       201:
 *         description: Book created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Book'
 *       400:
 *         description: Bad request (validation or duplicate ISBN)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       401:
 *         description: Unauthorized (missing/invalid token)
 *       403:
 *         description: Forbidden (not Admin)
 */
router.post('/', auth, permit('Admin'), bookController.addBook);

/**
 * @swagger
 * /api/books/{id}:
 *   put:
 *     tags: [Books]
 *     summary: Update a book (Admin only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Book ID
 *         schema:
 *           type: string
 *     requestBody:
 *       description: Fields to update (any of the book properties)
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/BookUpdate'
 *     responses:
 *       200:
 *         description: Updated book
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Book'
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Book not found
 */
router.put('/:id', auth, permit('Admin'), bookController.updateBook);

/**
 * @swagger
 * /api/books/{id}:
 *   delete:
 *     tags: [Books]
 *     summary: Delete a book (Admin only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Book ID to delete
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Book deleted
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Book deleted"
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Book not found
 */
router.delete('/:id', auth, permit('Admin'), bookController.deleteBook);

/**
 * @swagger
 * /api/books:
 *   get:
 *     tags: [Books]
 *     summary: List books (requires authentication)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: Page number (default 1)
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Items per page (default 10)
 *       - in: query
 *         name: author
 *         schema:
 *           type: string
 *         description: Filter by author (partial matches allowed)
 *       - in: query
 *         name: genre
 *         schema:
 *           type: string
 *         description: Filter by genre (partial matches allowed)
 *       - in: query
 *         name: title
 *         schema:
 *           type: string
 *         description: Filter by title (partial matches allowed)
 *     responses:
 *       200:
 *         description: Paginated list of books
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Book'
 *                 page:
 *                   type: integer
 *                 limit:
 *                   type: integer
 *                 total:
 *                   type: integer
 *       401:
 *         description: Unauthorized
 */
router.get('/', auth, bookController.listBooks);

module.exports = router;
