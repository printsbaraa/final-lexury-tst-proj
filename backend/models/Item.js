const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Perfume name is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Perfume description is required'],
    trim: true
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price must be non-negative']
  },
  imageUrl: {
    type: String,
    trim: true,
    default: ''
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'CreatedBy user reference is required']
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Item', itemSchema);
