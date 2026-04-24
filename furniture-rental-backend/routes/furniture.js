const express = require('express');
const router = express.Router();
const Furniture = require('../models/Furniture');

// GET all furniture items
router.get('/', async (req, res) => {
  try {
    const furniture = await Furniture.find().sort({ createdAt: -1 });
    res.json(furniture);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET single furniture item
router.get('/:id', async (req, res) => {
  try {
    const furniture = await Furniture.findById(req.params.id);
    if (!furniture) {
      return res.status(404).json({ message: 'Furniture not found' });
    }
    res.json(furniture);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST create new furniture
router.post('/', async (req, res) => {
  try {
    const furniture = new Furniture({
      ...req.body,
      availableQuantity: req.body.quantity
    });
    const newFurniture = await furniture.save();
    
    // Emit socket event for real-time update
    const io = req.app.get('io');
    io.emit('furnitureAdded', newFurniture);
    
    res.status(201).json(newFurniture);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT update furniture
router.put('/:id', async (req, res) => {
  try {
    const rental = await Rental.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!rental) {
      return res.status(404).json({ message: 'Rental not found' });
    }

    const io = req.app.get('io');
    io.emit('rentalUpdated', rental);

    res.json(rental);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});


// DELETE furniture
router.delete('/:id', async (req, res) => {
  try {
    const furniture = await Furniture.findByIdAndDelete(req.params.id);
    if (!furniture) {
      return res.status(404).json({ message: 'Furniture not found' });
    }
    
    // Emit socket event
    const io = req.app.get('io');
    io.emit('furnitureDeleted', req.params.id);
    
    res.json({ message: 'Furniture deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;