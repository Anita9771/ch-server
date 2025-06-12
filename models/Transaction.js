// const mongoose = require("mongoose");

// const transactionSchema = new mongoose.Schema({
//   userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
//   type: { type: String, enum: ["crypto"], required: true },
//   subtype: { type: String, enum: ["send", "receive"], required: true },
//   status: { type: String, enum: ["accepted", "declined", "credited"], required: true },
//   currency: { type: String, required: true },
//   amount: { type: Number, required: true },
//   crypto: { type: String, default: null, required: true }, // e.g. 'btc', 'eth', etc.
//   network: { type: String },
//   walletAddress: { type: String },
//   requestId: { type: mongoose.Schema.Types.ObjectId, ref: "CryptoRequest" },
//   date: { type: Date, default: Date.now },
// });

// module.exports = mongoose.model("Transaction", transactionSchema);

const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  type: { type: String, enum: ["credit", "debit", "crypto"], required: true },
  amount: { type: Number, required: true },
  crypto: { type: String, default: null }, // e.g. 'btc', 'eth', etc.
  status: { type: String, enum: ["pending", "completed", "failed", "accepted", "declined"], default: "completed" },
  date: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Transaction", transactionSchema);

