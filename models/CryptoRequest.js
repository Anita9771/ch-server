const mongoose = require('mongoose');

const cryptoRequestSchema = new mongoose.Schema({
  // userEmail: { type: String, required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  amount: { type: Number, required: true },
  crypto: { type: String, required: true },
  network: { type: String, required: true },
  walletAddress: { type: String }, // Only for 'send'
  type: { type: String, enum: ["send", "receive"], required: true },
  status: { type: String, enum: ["pending", "accepted", "declined", "credited"], default: "pending" },
  date: { type: Date, default: Date.now }
});

module.exports = mongoose.model("CryptoRequest", cryptoRequestSchema);
