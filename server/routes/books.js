import express from 'express';
import Book from '../models/Book.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// GET /api/books
router.get('/', async (req, res) => {
  try {
    const { status, genre, sellerId } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (genre) filter.genre = genre;
    if (sellerId) filter.sellerId = sellerId;

    const books = await Book.find(filter)
      .populate('sellerId', 'displayName email photoURL location')
      .sort({ createdAt: -1 });

    return res.json(books);
  } catch (error) {
    console.error('Get books error:', error);
    return res.status(500).json({ message: 'Failed to load books' });
  }
});

// GET /api/books/:id
router.get('/:id', async (req, res) => {
  try {
    const book = await Book.findById(req.params.id).populate(
      'sellerId',
      'displayName email photoURL location'
    );
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    return res.json(book);
  } catch (error) {
    console.error('Get book error:', error);
    return res.status(500).json({ message: 'Failed to load book details' });
  }
});

// POST /api/books
router.post('/', protect, async (req, res) => {
  try {
    const {
      title,
      author,
      genre,
      price,
      condition,
      description,
      coverUrl,
      images,
      status,
      sellerLocation,
    } = req.body;

    if (!title || !author || price === undefined) {
      return res.status(400).json({ message: 'Title, author, and price are required' });
    }

    const imageList = Array.isArray(images) && images.length > 0
      ? images
      : coverUrl
        ? [coverUrl]
        : [];

    const book = await Book.create({
      title,
      author,
      genre: genre || 'Fiction',
      price: Number(price),
      condition: condition || 'Good',
      description: description || '',
      coverUrl: coverUrl || imageList[0] || '',
      images: imageList,
      status: status || 'available',
      sellerId: req.user._id,
      sellerLocation: sellerLocation || req.user.location,
    });

    return res.status(201).json(book);
  } catch (error) {
    console.error('Create book error:', error);
    return res.status(500).json({ message: 'Failed to create listing' });
  }
});

// PATCH /api/books/:id
router.patch('/:id', protect, async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    if (
      book.sellerId.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ message: 'Not authorized to update this listing' });
    }

    Object.assign(book, req.body);
    await book.save();
    return res.json(book);
  } catch (error) {
    console.error('Update book error:', error);
    return res.status(500).json({ message: 'Failed to update listing' });
  }
});

// DELETE /api/books/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    if (
      book.sellerId.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ message: 'Not authorized to delete this listing' });
    }

    await book.deleteOne();
    return res.json({ message: 'Book listing removed' });
  } catch (error) {
    console.error('Delete book error:', error);
    return res.status(500).json({ message: 'Failed to delete listing' });
  }
});

export default router;
