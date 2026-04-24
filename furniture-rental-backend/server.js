const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');
require('dotenv').config();

// Import routes
const furnitureRoutes = require('./routes/furniture');
const customerRoutes = require('./routes/customers');
const rentalRoutes = require('./routes/rentals');

// Import socket handlers
const rentalSocket = require('./sockets/rentalSocket');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST", "PUT", "DELETE"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Make io accessible to routes
app.set('io', io);

// Routes
app.use('/api/furniture', furnitureRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/rentals', rentalRoutes);

// Socket.io connection handling
rentalSocket(io);

// FIXED: MongoDB connection without deprecated options
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ MongoDB Connected successfully'))
  .catch(err => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1); // Exit if cannot connect to database
  });

// Basic route
app.get('/', (req, res) => {
  res.json({ 
    message: 'Furniture Rental API is running',
    status: 'active',
    endpoints: {
      furniture: '/api/furniture',
      customers: '/api/customers',
      rentals: '/api/rentals'
    }
  });
});

// 404 handler
app.use((req, res, next) => {
  res.status(404).json({
    error: 'Route not found',
    path: req.path,
    method: req.method
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    message: 'Something went wrong!',
    error: err.message 
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(` Server running on port ${PORT}`);
  console.log(` WebSocket ready for connections`);
});