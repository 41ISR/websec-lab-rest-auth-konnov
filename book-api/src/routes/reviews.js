const express = require('express');
const { addReview, getBookReviews, deleteReview } = require('../controllers/reviewController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.post('/:id/reviews', authenticate, addReview);
router.get('/:id/reviews', getBookReviews);
router.delete('/reviews/:id', authenticate, deleteReview);

module.exports = router;