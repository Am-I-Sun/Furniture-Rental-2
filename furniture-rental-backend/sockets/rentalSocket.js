module.exports = (io) => {
  io.on('connection', (socket) => {
    console.log('New client connected:', socket.id);
    
    // Join a room for real-time updates on specific rental
    socket.on('joinRentalRoom', (rentalId) => {
      socket.join(`rental_${rentalId}`);
      console.log(`Client joined rental room: ${rentalId}`);
    });
    
    socket.on('leaveRentalRoom', (rentalId) => {
      socket.leave(`rental_${rentalId}`);
    });
    
    // Handle real-time inventory check
    socket.on('checkAvailability', async (furnitureId, callback) => {
      try {
        const Furniture = require('../models/Furniture');
        const furniture = await Furniture.findById(furnitureId);
        if (callback) {
          callback({ available: furniture.availableQuantity });
        }
      } catch (error) {
        if (callback) {
          callback({ error: error.message });
        }
      }
    });
    
    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });
  });
};