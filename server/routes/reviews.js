import express from 'express';
import Review from '../models/Review.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// GET /api/reviews?bookId=...
router.get('/', async (req, res) => {
  try {
    const { bookId } = req.query;
    const filter = bookId ? { bookId } : {};
    const reviews = await Review.find(filter).sort({ createdAt: -1 });
    return res.json(reviews);
  } catch (error) {
    console.error('Get reviews error:', error);
    return res.status(500).json({ message: 'Failed to load reviews' });
  }
});

// POST /api/reviews
router.post('/', protect, async (req, res) => {
  try {
    const { toUserId, bookId, rating, comment } = req.body;
    const resolvedToUserId = toUserId?._id || toUserId;
    const resolvedBookId = bookId?._id || bookId;

    if (!resolvedBookId || !rating || !comment) {
      return res.status(400).json({ message: 'Book, rating, and comment are required' });
    }

    const review = await Review.create({
      fromUserId: req.user._id,
      toUserId: resolvedToUserId || req.user._id,
      bookId: resolvedBookId,
      rating: Number(rating),
      comment: comment.trim(),
    });

    return res.status(201).json(review);
  } catch (error) {
    console.error('Create review error:', error);
    return res.status(500).json({ message: 'Failed to create review' });
  }
});

export default router;
