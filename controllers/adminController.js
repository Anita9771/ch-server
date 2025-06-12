const express = require("express");
// const router = express.Router();
const asyncHandler = require("express-async-handler");
const User = require("../models/User");
const Transaction = require("../models/Transaction");
const Limit = require("../models/Limit");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const Admin = require("../models/Admin");
const protectAdmin = require("../middleware/adminMiddleware");
const TransferRequest = require('../models/TransferRequest');
const cryptoRequestSchema = require('../models/CryptoRequest');

// Generate JWT
const generateToken = (adminId) => {
    return jwt.sign({ id: adminId }, process.env.JWT_SECRET, {
        expiresIn: "1d",
    });
};

// Register a new admin
exports.register = async (req, res) => {
  const { username, password } = req.body;
  try {
    const exists = await Admin.findOne({ username });
    if (exists) return res.status(400).json({ message: "Admin already exists" });

    // No manual hashing needed here due to pre('save') hook
    const admin = await Admin.create({ username, password });

    res.json({ message: "Admin created" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// Admin login
exports.login = async (req, res) => {
    const { username, password } = req.body;
    try {
        const admin = await Admin.findOne({ username });
        if (!admin) return res.status(404).json({ message: "Admin not found" });

        const isMatch = await bcrypt.compare(password, admin.password);
        if (!isMatch) return res.status(401).json({ message: "Invalid credentials" });

        const token = generateToken(admin._id);
        res.json({ token });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};



// Credit a user
exports.creditUser = async (req, res) => {
    try {
        const { amount } = req.body;
        const transaction = await Transaction.create({
            user: req.params.id,
            type: "credit",
            amount,
            status: "approved"
        });
        res.json(transaction);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Consolidated approveUser
exports.approveUser = async (req, res) => {
    try {
        const user = await User.findByIdAndUpdate(
            req.params.id, 
            { isApproved: true }, 
            { new: true }
        ).select("-password");
        
        if (!user) return res.status(404).json({ message: "User not found" });
        res.json({ message: "User approved", user });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Consolidated getUsers (remove getAllUsers)
exports.getUsers = async (req, res) => {
    try {
        const users = await User.find().select("-password");
        res.json(users);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Get all transactions
exports.getTransactions = async (req, res) => {
    try {
        const transactions = await Transaction.find().populate("user");
        res.json(transactions);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Update transaction status
exports.updateTransactionStatus = async (req, res) => {
    const { status } = req.body;
    try {
        if (!["approved", "rejected"].includes(status)) return res.status(400).json({ message: "Invalid status" });

        const transaction = await Transaction.findByIdAndUpdate(req.params.id, { status }, { new: true });
        if (!transaction) return res.status(404).json({ message: "Transaction not found" });
        res.json(transaction);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Set category limits
exports.setCategoryLimits = async (req, res) => {
    const { category, creditLimit, withdrawLimit, cryptoLimit } = req.body;
    try {
        const limit = await Limit.findOneAndUpdate(
            { category },
            { creditLimit, withdrawLimit, cryptoLimit },
            { upsert: true, new: true }
        );
        res.json(limit);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Get admin profile
exports.getAdminProfile = async (req, res) => {
    try {
        const admin = req.admin;
        const profile = {
            name: admin.name,
            lastLogin: admin.lastLogin || new Date(),
        };
        res.json(profile);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getWithdrawals = async (req, res) => {
  const data = await TransferRequest.find({ type: 'withdraw' }).populate('user');
  res.json(data.map(t => ({
    ...t.toObject(),
    userEmail: t.user.email,
  })));
};

exports.getCredits = async (req, res) => {
  const data = await TransferRequest.find({ type: 'credit' }).populate('user');
  res.json(data.map(t => ({
    ...t.toObject(),
    userEmail: t.user.email,
  })));
};


exports.handleAction = async (req, res) => {
  const { type, action, id } = req.params;

  try {
    const request = await TransferRequest.findById(id).populate('user');
    if (!request) return res.status(404).json({ message: "Request not found" });

    if (request.status !== 'pending') {
      return res.status(400).json({ message: "Request already processed" });
    }

    if (action === 'accept') {
      request.status = 'approved';

      const amount = request.amount;
      const user = request.user;

      if (type === 'withdraw') {
        user.balance -= amount;

        // Record withdrawal transaction
        await new Transaction({
          user: user._id,
          amount,
          type: "debit",
          status: "completed",
          // description: "Admin approved withdrawal"
        }).save();

      } else if (type === 'credit') {
        user.balance += amount;

        // Record credit transaction
        await new Transaction({
          user: user._id,
          amount,
          type: "credit",
          status: "completed",
          // description: "Admin approved credit"
        }).save();
      }

      await user.save();

    } else if (action === 'decline') {
      request.status = 'declined';
    } else {
      return res.status(400).json({ message: "Invalid action" });
    }

    await request.save();
    res.json({ message: `Request ${action}ed successfully` });

  } catch (err) {
    console.error("Error in handleAction:", err);
    res.status(500).json({ message: "Server error processing request" });
  }
};


// GET all users
// exports.getAllUsers = asyncHandler(async (req, res) => {
//   const users = await User.find().select("-password");
//   res.json(users);
// });

// Approve a user
// exports.approveUser = asyncHandler(async (req, res) => {
//   const user = await User.findById(req.params.id);
//   if (!user) throw new Error("User not found");

//   user.approved = true;
//   await user.save();
//   res.json({ message: "User approved" });
// });

// Update user category
exports.updateUserCategory = asyncHandler(async (req, res) => {
  const { category } = req.body;
  const user = await User.findById(req.params.id);
  if (!user) throw new Error("User not found");

  user.category = category;
  await user.save();
  res.json({ message: "Category updated" });
});

// Block a user
exports.blockUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new Error("User not found");

  user.isBlocked = true;
  await user.save();
  res.json({ message: "User blocked" });
});

// Delete user
exports.deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new Error("User not found");

  await user.remove();
  res.json({ message: "User deleted" });
});


exports.creditCrypto = async (req, res) => {
  const { userId, currency, network, amount } = req.body;

  if (!userId || !currency || !network || !amount) {
    return res.status(400).json({ message: "All fields are required" });
  }

  const user = await User.findById(userId);
  if (!user) return res.status(404).json({ message: "User not found" });

  // Add transaction
  const transaction = new Transaction({
    user: userId,
    crypto: currency,
    amount,
    status: "completed",
    type: "credit", // Assuming this is a receive transaction
  });
  await transaction.save();

  // Update user's crypto holdings
  user.crypto[currency] = (user.crypto[currency] || 0) + parseFloat(amount);
  await user.save();

  res.json({ message: "Crypto credited and user holdings updated", transaction });
};


