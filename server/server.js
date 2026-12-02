import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import dns from 'dns';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const currentDns = dns.getServers();
if (currentDns.length === 0 || currentDns.every((s) => s === '127.0.0.1' || s === '::1')) {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import authRoutes from './routes/auth.js';
import bookRoutes from './routes/books.js';
import orderRoutes from './routes/orders.js';
import chatRoutes from './routes/chat.js';
import wishlistRoutes from './routes/wishlist.js';
import userRoutes from './routes/users.js';
import reviewRoutes from './routes/reviews.js';

dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// MongoDB Connection
const MONGODB_URI =
  process.env.MONGODB_URI ||
  'mongodb+srv://<db_username>:<db_password>@cluster0.ltsd0mf.mongodb.net/libriswap?retryWrites=true&w=majority';
mongoose.connect(MONGODB_URI)
  .then(() => console.log('Database connected'))
  .catch((err) => {
    console.error('MongoDB connection error:', err);
    if (err.name === 'MongooseServerSelectionError') {
      console.error('\x1b[33m%s\x1b[0m', 'TIP: This often means your IP address is not whitelisted in MongoDB Atlas.');
      console.error('\x1b[33m%s\x1b[0m', 'Go to Atlas -> Network Access and add your current IP address.');
    }
  });

// Routes
app.get('/api/health', (req, res) => {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  const state = states[mongoose.connection.readyState] || 'unknown';
  res.json({
    status: state === 'connected' ? 'ok' : 'degraded',
    database: state,
    dbName: mongoose.connection.name || null,
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/users', userRoutes);
app.use('/api/reviews', reviewRoutes);

// Serve frontend in production only when the built bundle exists locally
const frontendDist = path.resolve(__dirname, '../frontend/dist');
const frontendIndex = path.join(frontendDist, 'index.html');

if (process.env.NODE_ENV === 'production' && fs.existsSync(frontendIndex)) {
  app.use(express.static(frontendDist));
  app.get('*', (req, res) => {
    res.sendFile(frontendIndex);
  });
} else {
  app.get('/', (req, res) => {
    res.json({
      service: 'LibriSwap API',
      status: 'ok',
      health: '/api/health',
    });
  });
}

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
