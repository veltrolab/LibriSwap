import express from 'express';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// GET /api/wishlist
router.get('/', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'wishlist',
      populate: { path: 'sellerId', select: 'displayName photoURL email' },
    });
    return res.json(user?.wishlist || []);
  } catch (error) {
    console.error('Get wishlist error:', error);
    return res.status(500).json({ message: 'Failed to load wishlist' });
  }
});

// POST /api/wishlist/toggle
router.post('/toggle', protect, async (req, res) => {
  try {
    const { bookId } = req.body;
    if (!bookId) {
      return res.status(400).json({ message: 'bookId is required' });
    }

    const user = await User.findById(req.user._id);
    const exists = user.wishlist.some((id) => id.toString() === bookId.toString());

    if (exists) {
      user.wishlist = user.wishlist.filter((id) => id.toString() !== bookId.toString());
    } else {
      user.wishlist.push(bookId);
    }

    await user.save();
    await user.populate({
      path: 'wishlist',
      populate: { path: 'sellerId', select: 'displayName photoURL email' },
    });

    return res.json({ added: !exists, wishlist: user.wishlist });
  } catch (error) {
    console.error('Toggle wishlist error:', error);
    return res.status(500).json({ message: 'Failed to update wishlist' });
  }
});

// DELETE /api/wishlist/:bookId
router.delete('/:bookId', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.wishlist = user.wishlist.filter(
      (id) => id.toString() !== req.params.bookId.toString()
    );
    await user.save();
    await user.populate('wishlist');
    return res.json(user.wishlist);
  } catch (error) {
    console.error('Delete wishlist item error:', error);
    return res.status(500).json({ message: 'Failed to remove from wishlist' });
  }
});

export default router;
