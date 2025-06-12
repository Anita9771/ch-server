const mongoose = require('mongoose');

const creditRequestSchema = new mongoose.Schema({
  userEmail: { type: String, required: true },
  amount: { type: Number, required: true },
  status: { type: String, enum: ["pending", "accepted", "declined"], default: "pending" },
  date: { type: Date, default: Date.now }
});

module.exports = mongoose.model("CreditRequest", creditRequestSchema);
