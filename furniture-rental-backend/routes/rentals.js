const express = require('express');
const router = express.Router();
const Rental = require('../models/Rental');
const Furniture = require('../models/Furniture');
const Customer = require('../models/Customer');

// GET all rentals
router.get('/', async (req, res) => {
  try {
    const rentals = await Rental.find()
      .populate('customer', 'name email phone')
      .populate('furniture', 'name rentalPricePerDay')
      .sort({ createdAt: -1 });
    res.json(rentals);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET active rentals
router.get('/active', async (req, res) => {
  try {
    const rentals = await Rental.find({ status: 'active' })
      .populate('customer', 'name email phone')
      .populate('furniture', 'name rentalPricePerDay');
    res.json(rentals);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET overdue rentals
router.get('/overdue', async (req, res) => {
  try {
    const rentals = await Rental.find({ 
      status: 'active',
      endDate: { $lt: new Date() }
    }).populate('customer', 'name email phone')
      .populate('furniture', 'name');
    res.json(rentals);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST create rental
router.post('/', async (req, res) => {
  const session = await Rental.startSession();
  session.startTransaction();
  
  try {
    const { customerId, furnitureId, quantity, startDate, endDate, depositPaid, notes } = req.body;
    
    // Check furniture availability
    const furniture = await Furniture.findById(furnitureId);
    if (!furniture) {
      throw new Error('Furniture not found');
    }
    
    if (furniture.availableQuantity < quantity) {
      throw new Error('Insufficient quantity available');
    }
    
    // Calculate total amount
    const days = Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24));
    const totalAmount = furniture.rentalPricePerDay * quantity * days;
    
    // Create rental
    const rental = new Rental({
      customer: customerId,
      furniture: furnitureId,
      quantity,
      startDate,
      endDate,
      totalAmount,
      depositPaid,
      notes
    });
    
    // Update furniture quantity
    furniture.availableQuantity -= quantity;
    await furniture.save();
    
    // Update customer stats
    const customer = await Customer.findById(customerId);
    customer.totalRentals += 1;
    customer.activeRentals += 1;
    await customer.save();
    
    const savedRental = await rental.save({ session });
    await session.commitTransaction();
    
    // Populate the rental with customer and furniture details
    const populatedRental = await Rental.findById(savedRental._id)
      .populate('customer', 'name email phone')
      .populate('furniture', 'name rentalPricePerDay');
    
    // Emit socket event
    const io = req.app.get('io');
    io.emit('rentalCreated', populatedRental);
    io.emit('inventoryUpdated', furniture);
    
    res.status(201).json(populatedRental);
  } catch (error) {
    await session.abortTransaction();
    res.status(400).json({ message: error.message });
  } finally {
    session.endSession();
  }
});

// PUT return furniture
router.put('/:id/return', async (req, res) => {
  const session = await Rental.startSession();
  session.startTransaction();
  
  try {
    const rental = await Rental.findById(req.params.id);
    if (!rental) {
      throw new Error('Rental not found');
    }
    
    rental.actualReturnDate = new Date();
    rental.status = 'completed';
    await rental.save({ session });
    
    // Update furniture availability
    const furniture = await Furniture.findById(rental.furniture);
    furniture.availableQuantity += rental.quantity;
    await furniture.save({ session });
    
    // Update customer active rentals
    const customer = await Customer.findById(rental.customer);
    customer.activeRentals -= 1;
    await customer.save({ session });
    
    await session.commitTransaction();
    
    const updatedRental = await Rental.findById(rental._id)
      .populate('customer', 'name email phone')
      .populate('furniture', 'name');
    
    const io = req.app.get('io');
    io.emit('rentalReturned', updatedRental);
    io.emit('inventoryUpdated', furniture);
    
    res.json(updatedRental);
  } catch (error) {
    await session.abortTransaction();
    res.status(400).json({ message: error.message });
  } finally {
    session.endSession();
  }
});

// PUT schedule pickup
router.put('/:id/schedule-pickup', async (req, res) => {
  try {
    const { pickupDate, pickupAddress } = req.body;
    const rental = await Rental.findByIdAndUpdate(
      req.params.id,
      {
        'pickupScheduled.date': pickupDate,
        'pickupScheduled.address': pickupAddress,
        'pickupScheduled.confirmed': true
      },
      { new: true }
    ).populate('customer', 'name email phone')
     .populate('furniture', 'name');
    
    if (!rental) {
      return res.status(404).json({ message: 'Rental not found' });
    }
    
    const io = req.app.get('io');
    io.emit('pickupScheduled', rental);
    
    res.json(rental);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE rental (cancel)
router.delete('/:id', async (req, res) => {
  const session = await Rental.startSession();
  session.startTransaction();
  
  try {
    const rental = await Rental.findById(req.params.id);
    if (!rental) {
      throw new Error('Rental not found');
    }
    
    if (rental.status === 'active') {
      // Restore furniture quantity
      const furniture = await Furniture.findById(rental.furniture);
      furniture.availableQuantity += rental.quantity;
      await furniture.save({ session });
      
      // Decrease customer active rentals
      const customer = await Customer.findById(rental.customer);
      customer.activeRentals -= 1;
      await customer.save({ session });
    }
    
    rental.status = 'cancelled';
    await rental.save({ session });
    await session.commitTransaction();
    
    const io = req.app.get('io');
    io.emit('rentalCancelled', rental._id);
    
    res.json({ message: 'Rental cancelled successfully' });
  } catch (error) {
    await session.abortTransaction();
    res.status(400).json({ message: error.message });
  } finally {
    session.endSession();
  }
});

module.exports = router;