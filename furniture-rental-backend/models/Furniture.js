const mongoose = require('mongoose');

const furnitureSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Furniture name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: {
      values: ['Sofa', 'Bed', 'Table', 'Chair', 'Desk', 'Cabinet', 'Other'],
      message: 'Invalid category. Allowed values: Sofa, Bed, Table, Chair, Desk, Cabinet, Other'
    }
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: [0, 'Quantity cannot be negative'],
    validate: {
      validator: Number.isInteger,
      message: 'Quantity must be an integer'
    }
  },
  availableQuantity: {
    type: Number,
    required: [true, 'Available quantity is required'],
    min: [0, 'Available quantity cannot be negative'],
    validate: {
      validator: function(value) {
        return value <= this.quantity;
      },
      message: 'Available quantity cannot exceed total quantity'
    }
  },
  rentalPricePerDay: {
    type: Number,
    required: [true, 'Rental price per day is required'],
    min: [0, 'Price cannot be negative'],
    validate: {
      validator: function(value) {
        return Number.isFinite(value);
      },
      message: 'Price must be a valid number'
    }
  },
  deposit: {
    type: Number,
    required: [true, 'Deposit is required'],
    min: [0, 'Deposit cannot be negative'],
    validate: {
      validator: function(value) {
        return Number.isFinite(value);
      },
      message: 'Deposit must be a valid number'
    }
  },
  description: {
    type: String,
    default: '',
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  status: {
    type: String,
    enum: {
      values: ['available', 'rented', 'maintenance'],
      message: 'Invalid status. Allowed values: available, rented, maintenance'
    },
    default: 'available'
  },
  imageUrl: {
    type: String,
    default: '',
    trim: true
  }
}, {
  timestamps: true
});

// Index for better query performance
furnitureSchema.index({ category: 1, status: 1 });
furnitureSchema.index({ name: 'text' });

module.exports = mongoose.model('Furniture', furnitureSchema);
