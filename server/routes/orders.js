import express from 'express';
import Order from '../models/Order.js';
import Book from '../models/Book.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

// GET /api/orders/all (Admin only)
router.get('/all', protect, adminOnly, async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('buyerId', 'displayName email')
      .populate('sellerId', 'displayName email')
      .populate('bookId', 'title author price coverUrl images')
      .sort({ createdAt: -1 });
    return res.json(orders);
  } catch (error) {
    console.error('Get all orders error:', error);
    return res.status(500).json({ message: 'Failed to load all orders' });
  }
});

// GET /api/orders (Current user's orders)
router.get('/', protect, async (req, res) => {
  try {
    const orders = await Order.find({ buyerId: req.user._id })
      .populate('sellerId', 'displayName email')
      .populate('bookId', 'title author genre price coverUrl images')
      .sort({ createdAt: -1 });
    return res.json(orders);
  } catch (error) {
    console.error('Get orders error:', error);
    return res.status(500).json({ message: 'Failed to load orders' });
  }
});

// POST /api/orders
router.post('/', protect, async (req, res) => {
  try {
    const { bookId, sellerId, amount, paymentMethod } = req.body;
    const resolvedBookId = bookId?._id || bookId;
    const resolvedSellerId = sellerId?._id || sellerId || req.user._id;

    if (!resolvedBookId || amount === undefined) {
      return res.status(400).json({ message: 'Book and amount are required' });
    }

    const order = await Order.create({
      buyerId: req.user._id,
      sellerId: resolvedSellerId,
      bookId: resolvedBookId,
      amount: Number(amount),
      paymentMethod: paymentMethod || 'credit',
      status: 'completed',
    });

    await Book.findByIdAndUpdate(resolvedBookId, { status: 'sold' });

    return res.status(201).json(order);
  } catch (error) {
    console.error('Create order error:', error);
    return res.status(500).json({ message: 'Failed to place order' });
  }
});

export default router;
