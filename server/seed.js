import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import dns from 'dns';
import path from 'path';
import { fileURLToPath } from 'url';

const currentDns = dns.getServers();
if (currentDns.length === 0 || currentDns.every((s) => s === '127.0.0.1' || s === '::1')) {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
}

import User from './models/User.js';
import Book from './models/Book.js';
import Order from './models/Order.js';
import Review from './models/Review.js';
import Thread from './models/Thread.js';
import Message from './models/Message.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

const MONGODB_URI = process.env.MONGODB_URI;

async function seed() {
  if (!MONGODB_URI) {
    throw new Error('MONGODB_URI is not set in server/.env');
  }

  console.log('Connecting to MongoDB Atlas...');
  await mongoose.connect(MONGODB_URI);
  console.log(`Connected to MongoDB (${mongoose.connection.name}) at ${mongoose.connection.host}`);

  // 1. Seed Users (Admin + Collector)
  const adminPasswordHash = await bcrypt.hash('Admin@123', 10);
  const collectorPasswordHash = await bcrypt.hash('Collector@123', 10);

  let adminUser = await User.findOne({ email: 'admin@libriswap.com' });
  if (!adminUser) {
    adminUser = await User.create({
      email: 'admin@libriswap.com',
      password: adminPasswordHash,
      displayName: 'System Curator',
      role: 'admin',
      loyaltyPoints: 500,
      isVerified: true,
      location: {
        lat: 28.6139,
        lng: 77.209,
        address: 'Connaught Place, New Delhi',
      },
    });
  }

  let collectorUser = await User.findOne({ email: 'collector@libriswap.com' });
  if (!collectorUser) {
    collectorUser = await User.create({
      email: 'collector@libriswap.com',
      password: collectorPasswordHash,
      displayName: 'Collector',
      role: 'user',
      loyaltyPoints: 150,
      isVerified: true,
      location: {
        lat: 28.5355,
        lng: 77.391,
        address: 'Local Collector Hub, Noida',
      },
    });
  }

  // 2. Seed Books (skip duplicates by title)
  const sampleBooks = [
    {
      title: 'The Great Gatsby',
      author: 'F. Scott Fitzgerald',
      genre: 'Fiction',
      price: 499,
      condition: 'Excellent',
      description: 'A classic tale of the American dream.',
      coverUrl: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80',
      images: ['https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80'],
      status: 'available',
      sellerId: adminUser._id,
      sellerLocation: { lat: 28.6139, lng: 77.209, address: 'Connaught Place, New Delhi' },
    },
    {
      title: 'Sapiens',
      author: 'Yuval Noah Harari',
      genre: 'Non-Fiction',
      price: 699,
      condition: 'New',
      description: 'A brief history of humankind.',
      coverUrl: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80',
      images: ['https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80'],
      status: 'available',
      sellerId: adminUser._id,
      sellerLocation: { lat: 28.6139, lng: 77.209, address: 'Connaught Place, New Delhi' },
    },
    {
      title: 'Dune',
      author: 'Frank Herbert',
      genre: 'Sci-Fi',
      price: 549,
      condition: 'Good',
      description: 'The epic space opera masterpiece.',
      coverUrl: 'https://images.unsplash.com/photo-1543004218-2bc129037397?auto=format&fit=crop&q=80',
      images: ['https://images.unsplash.com/photo-1543004218-2bc129037397?auto=format&fit=crop&q=80'],
      status: 'available',
      sellerId: adminUser._id,
      sellerLocation: { lat: 28.6139, lng: 77.209, address: 'Connaught Place, New Delhi' },
    },
    {
      title: 'The Hobbit',
      author: 'J.R.R. Tolkien',
      genre: 'Fantasy',
      price: 399,
      condition: 'Fair',
      description: 'There and back again.',
      coverUrl: 'https://images.unsplash.com/photo-1621351123083-ae1f3014902b?auto=format&fit=crop&q=80',
      images: ['https://images.unsplash.com/photo-1621351123083-ae1f3014902b?auto=format&fit=crop&q=80'],
      status: 'available',
      sellerId: collectorUser._id,
      sellerLocation: { lat: 28.5355, lng: 77.391, address: 'Local Collector Hub, Noida' },
    },
    {
      title: 'Atomic Habits',
      author: 'James Clear',
      genre: 'Non-Fiction',
      price: 799,
      condition: 'New',
      description: 'An easy & proven way to build good habits.',
      coverUrl: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&q=80',
      images: ['https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&q=80'],
      status: 'sold',
      sellerId: adminUser._id,
      sellerLocation: { lat: 28.6139, lng: 77.209, address: 'Connaught Place, New Delhi' },
    },
    {
      title: 'Sherlock Holmes',
      author: 'Arthur Conan Doyle',
      genre: 'Mystery',
      price: 349,
      condition: 'Good',
      description: "The adventures of the world's greatest detective.",
      coverUrl: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&q=80',
      images: ['https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&q=80'],
      status: 'available',
      sellerId: collectorUser._id,
      sellerLocation: { lat: 28.5355, lng: 77.391, address: 'Local Collector Hub, Noida' },
    },
  ];

  const bookDocs = {};
  for (const b of sampleBooks) {
    let existingBook = await Book.findOne({ title: b.title });
    if (!existingBook) {
      existingBook = await Book.create(b);
    }
    bookDocs[b.title] = existingBook;
  }

  // 3. Seed Wishlist on Collector
  if (collectorUser.wishlist.length === 0 && bookDocs['Dune'] && bookDocs['The Great Gatsby']) {
    collectorUser.wishlist = [bookDocs['Dune']._id, bookDocs['The Great Gatsby']._id];
    await collectorUser.save();
  }

  // 4. Seed Sample Order
  const orderCount = await Order.countDocuments();
  if (orderCount === 0 && bookDocs['Atomic Habits']) {
    await Order.create({
      buyerId: collectorUser._id,
      sellerId: adminUser._id,
      bookId: bookDocs['Atomic Habits']._id,
      amount: bookDocs['Atomic Habits'].price + 49,
      paymentMethod: 'upi',
      status: 'completed',
    });
  }

  // 5. Seed Sample Review
  const reviewCount = await Review.countDocuments();
  if (reviewCount === 0 && bookDocs['The Great Gatsby']) {
    await Review.create({
      fromUserId: collectorUser._id,
      toUserId: adminUser._id,
      bookId: bookDocs['The Great Gatsby']._id,
      rating: 5,
      comment: 'Immaculate hardcover binding and crisp pages. Packaged carefully.',
    });
  }

  // 6. Seed Sample Chat Thread + Messages
  const threadCount = await Thread.countDocuments();
  if (threadCount === 0 && bookDocs['Sherlock Holmes']) {
    const thread = await Thread.create({
      participants: [adminUser._id, collectorUser._id],
      bookId: bookDocs['Sherlock Holmes']._id,
      lastMessage: 'Yes, it is still available and ready for dispatch.',
      lastMessageTime: new Date(),
    });

    await Message.create([
      {
        threadId: thread._id,
        senderId: adminUser._id,
        text: 'Hello! Is this Sherlock Holmes edition still available?',
      },
      {
        threadId: thread._id,
        senderId: collectorUser._id,
        text: 'Yes, it is still available and ready for dispatch.',
      },
    ]);
  }

  const counts = {
    users: await User.countDocuments(),
    books: await Book.countDocuments(),
    orders: await Order.countDocuments(),
    reviews: await Review.countDocuments(),
    threads: await Thread.countDocuments(),
    messages: await Message.countDocuments(),
  };

  console.log('Seed completed successfully. Collection counts:', counts);
  await mongoose.disconnect();
}

seed().catch(async (err) => {
  console.error('Seed failed:', err);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
