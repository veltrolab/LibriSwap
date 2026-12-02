import express from 'express';
import Thread from '../models/Thread.js';
import Message from '../models/Message.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// GET /api/chat/threads
router.get('/threads', protect, async (req, res) => {
  try {
    const threads = await Thread.find({ participants: req.user._id })
      .populate('participants', 'displayName photoURL email')
      .populate('bookId', 'title price coverUrl images')
      .sort({ lastMessageTime: -1 });

    return res.json(threads);
  } catch (error) {
    console.error('Get threads error:', error);
    return res.status(500).json({ message: 'Failed to load chat threads' });
  }
});

// POST /api/chat/threads
router.post('/threads', protect, async (req, res) => {
  try {
    const { participantId, bookId } = req.body;
    const otherUserId = participantId?._id || participantId;
    const resolvedBookId = bookId?._id || bookId;

    if (!otherUserId) {
      return res.status(400).json({ message: 'Participant is required' });
    }

    const query = {
      participants: { $all: [req.user._id, otherUserId] },
    };
    if (resolvedBookId) {
      query.bookId = resolvedBookId;
    }

    let thread = await Thread.findOne(query);
    if (!thread) {
      thread = await Thread.create({
        participants: [req.user._id, otherUserId],
        bookId: resolvedBookId,
      });
    }

    await thread.populate('participants', 'displayName photoURL email');
    return res.status(201).json(thread);
  } catch (error) {
    console.error('Create thread error:', error);
    return res.status(500).json({ message: 'Failed to start chat thread' });
  }
});

// GET /api/chat/threads/:id/messages
router.get('/threads/:id/messages', protect, async (req, res) => {
  try {
    const thread = await Thread.findById(req.params.id);
    if (!thread) {
      return res.status(404).json({ message: 'Thread not found' });
    }

    const isParticipant = thread.participants.some(
      (p) => p.toString() === req.user._id.toString()
    );
    if (!isParticipant) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const messages = await Message.find({ threadId: thread._id }).sort({ createdAt: 1 });
    return res.json(messages);
  } catch (error) {
    console.error('Get messages error:', error);
    return res.status(500).json({ message: 'Failed to load messages' });
  }
});

// POST /api/chat/threads/:id/messages
router.post('/threads/:id/messages', protect, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text?.trim()) {
      return res.status(400).json({ message: 'Message text is required' });
    }

    const thread = await Thread.findById(req.params.id);
    if (!thread) {
      return res.status(404).json({ message: 'Thread not found' });
    }

    const isParticipant = thread.participants.some(
      (p) => p.toString() === req.user._id.toString()
    );
    if (!isParticipant) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const message = await Message.create({
      threadId: thread._id,
      senderId: req.user._id,
      text: text.trim(),
    });

    thread.lastMessage = text.trim();
    thread.lastMessageTime = new Date();
    await thread.save();

    return res.status(201).json(message);
  } catch (error) {
    console.error('Send message error:', error);
    return res.status(500).json({ message: 'Failed to send message' });
  }
});

export default router;
