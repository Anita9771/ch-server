const mongoose = require('mongoose');

const transferRequestSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['withdraw', 'credit'], required: true },
  amount: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'approved', 'declined'], default: 'pending' },
  accountName: { type: String },
  accountNumber: { type: String },
  bankName: { type: String },
  date: { type: Date, default: Date.now },
});

module.exports = mongoose.model('TransferRequest', transferRequestSchema);
