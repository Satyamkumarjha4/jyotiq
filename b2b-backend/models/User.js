const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: true
  },
  mobile: {
    type: String,
    unique: true,
    sparse: true // allows multiple docs with null
  },
  kundaliData: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Kundali'
  },
  subscriptions: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subscription'
  }],
  businessId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Business',
    required: false // Not all users belong to a business
  },
  isAdmin: {
    type: Boolean,
    default: false
  },
  role: {
    type: String,
    enum: ['user', 'admin', 'super_admin'],
    default: 'user'
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'suspended'],
    default: 'active'
  },
  lastLoginAt: {
    type: Date
  }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);