const express = require("express");
const CryptoRequest = require("../models/CryptoRequest");
const User = require("../models/User");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/account/crypto-request/send", protect, async (req, res) => {
  const { amount, crypto, network, walletAddress } = req.body;
  const authUser = req.user; // rename this to avoid conflict

  if (!amount || !crypto || !network || !walletAddress) {
    return res.status(400).json({ message: "All fields are required." });
  }

  try {
    const user = await User.findById(authUser._id); // no conflict now

    if (!user || !user.crypto) {
      return res.status(400).json({ message: "User crypto balances not found." });
    }

    const normalizedCrypto = crypto.toLowerCase();
    const balance = Number(user.crypto[normalizedCrypto]) || 0;
    const numericAmount = parseFloat(amount);

    if (isNaN(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({ message: "Invalid amount provided." });
    }

    if (numericAmount > balance) {
      return res.status(400).json({
        message: `Insufficient ${normalizedCrypto.toUpperCase()} balance.`,
      });
    }

    const newRequest = new CryptoRequest({
      user: user._id,
      amount: numericAmount,
      crypto: normalizedCrypto,
      network,
      walletAddress,
      type: "send",
    });

    await newRequest.save();

    res.json({ message: "Request submitted for admin approval." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
