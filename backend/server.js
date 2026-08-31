require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./src/config/db');
const { errorHandler } = require('./src/middleware/errorHandler');

const userRoutes = require('./src/routes/userRoutes');
const postRoutes = require('./src/routes/postRoutes');
const connectionRoutes = require('./src/routes/connectionRoutes');
const chatRoutes = require('./src/routes/chatRoutes');
const uploadRoutes = require('./src/routes/uploadRoutes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Request Logging Middleware
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${Date.now() - start}ms)`);
  });
  next();
});

// Health Check
app.get('/health', (req, res) => res.json({ status: 'ok', message: 'DocConnect API is running' }));

// API Routes
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/posts', postRoutes);
app.use('/api/v1/connections', connectionRoutes);
app.use('/api/v1/chats', chatRoutes);
app.use('/api/v1/uploads', uploadRoutes);

// Error handling middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Connect to Database and start server
if (process.env.NODE_ENV !== 'test') {
  connectDB().then(() => {
    app.listen(PORT, () => {
      console.log(`DocConnect Server running on port ${PORT}`);
    });
  }).catch((err) => {
    console.error('Failed to connect to DB:', err.message);
  });
}

module.exports = app;
