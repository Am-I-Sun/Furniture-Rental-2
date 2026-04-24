const mongoose = require('mongoose');

const rentalSchema = new mongoose.Schema({
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: [true, 'Customer is required']
  },
  furniture: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Furniture',
    required: [true, 'Furniture is required']
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: [1, 'Quantity must be at least 1'],
    validate: {
      validator: Number.isInteger,
      message: 'Quantity must be an integer'
    }
  },
  startDate: {
    type: Date,
    required: [true, 'Start date is required'],
    validate: {
      validator: function(value) {
        return value <= this.endDate;
      },
      message: 'Start date must be before end date'
    }
  },
  endDate: {
    type: Date,
    required: [true, 'End date is required'],
    validate: {
      validator: function(value) {
        return value >= this.startDate;
      },
      message: 'End date must be after start date'
    }
  },
  actualReturnDate: {
    type: Date,
    validate: {
      validator: function(value) {
        return !value || value >= this.startDate;
      },
      message: 'Return date must be after start date'
    }
  },
  totalAmount: {
    type: Number,
    required: [true, 'Total amount is required'],
    min: [0, 'Total amount cannot be negative'],
    validate: {
      validator: function(value) {
        return Number.isFinite(value);
      },
      message: 'Total amount must be a valid number'
    }
  },
  depositPaid: {
    type: Number,
    required: [true, 'Deposit paid is required'],
    min: [0, 'Deposit cannot be negative'],
    validate: {
      validator: function(value) {
        return Number.isFinite(value);
      },
      message: 'Deposit must be a valid number'
    }
  },
  depositReturned: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: {
      values: ['active', 'completed', 'overdue', 'cancelled'],
      message: 'Invalid status. Allowed values: active, completed, overdue, cancelled'
    },
    default: 'active'
  },
  pickupScheduled: {
    date: {
      type: Date
    },
    address: {
      type: String,
      trim: true,
      maxlength: [300, 'Address cannot exceed 300 characters']
    },
    confirmed: {
      type: Boolean,
      default: false
    }
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [1000, 'Notes cannot exceed 1000 characters']
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'partial', 'paid', 'refunded'],
    default: 'pending'
  }
}, {
  timestamps: true
});

// Indexes for better query performance
rentalSchema.index({ customer: 1, status: 1 });
rentalSchema.index({ furniture: 1, status: 1 });
rentalSchema.index({ status: 1, endDate: 1 });
rentalSchema.index({ createdAt: -1 });

// Pre-save hook to check for overdue rentals
rentalSchema.pre('save', function() {
  if (this.status === 'active' && new Date() > this.endDate && !this.actualReturnDate) {
    this.status = 'overdue';
    console.log("Type of next:", typeof next);

  }
});


// Instance method to check if rental is overdue
rentalSchema.methods.checkOverdue = function() {
  if (this.status === 'active' && new Date() > this.endDate && !this.actualReturnDate) {
    this.status = 'overdue';
    return true;
  }
  return false;
};

// Instance method to calculate rental duration in days
rentalSchema.methods.getRentalDuration = function() {
  const diffTime = Math.abs(this.endDate - this.startDate);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

// Static method to find overdue rentals
rentalSchema.statics.findOverdue = function() {
  return this.find({
    status: 'active',
    endDate: { $lt: new Date() },
    actualReturnDate: null
  }).populate('customer', 'name email phone').populate('furniture', 'name');
};

module.exports = mongoose.model('Rental', rentalSchema);
