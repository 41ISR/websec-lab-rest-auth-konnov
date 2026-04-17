const express = require('express');
const {
  getAllBooks,
  getBookById,
  addBook,
  updateBook,
  deleteBook
} = require('../controllers/bookController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/', getAllBooks);
router.get('/:id', getBookById);
router.post('/', authenticate, addBook);
router.put('/:id', authenticate, updateBook);
router.delete('/:id', authenticate, deleteBook);

module.exports = router;