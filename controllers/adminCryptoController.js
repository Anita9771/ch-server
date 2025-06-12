
const CryptoRequest = require('../models/CryptoRequest');
const User = require('../models/User');
const Transaction = require('../models/Transaction'); // import transaction model

// Accept request and log transaction
exports.acceptCryptoRequest = async (req, res) => {
  try {
    const request = await CryptoRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: "Request not found" });
    if (request.status !== "pending") return res.status(400).json({ message: "Request already processed" });
    if (request.type !== "send") return res.status(400).json({ message: "Only send requests require approval." });

    const user = await User.findById(request.user);
    if (!user) return res.status(404).json({ message: "User not found" });

    const balance = user.crypto?.[request.crypto] || 0;
    if (balance < request.amount) {
      return res.status(400).json({ message: `User has insufficient ${request.crypto.toUpperCase()} balance.` });
    }

    // Deduct crypto and save
    user.crypto[request.crypto] -= request.amount;
    await user.save();

    // Update request status
    request.status = "accepted";
    await request.save();

    // Save transaction history
    await Transaction.create({
      user: user._id,
      type: "crypto",
      subtype: "send",
      status: "accepted",
      crypto: request.crypto,
      amount: request.amount,
      network: request.network,
      walletAddress: request.walletAddress,
      requestId: request._id,
    });

    res.json({ message: "Crypto request accepted and transaction recorded." });
  } catch (err) {
    console.error("Error accepting crypto request:", err);
    res.status(500).json({ message: "Failed to accept crypto request" });
  }
};

// Decline request and log transaction
exports.declineCryptoRequest = async (req, res) => {
  try {
    const request = await CryptoRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: "Request not found" });
    if (request.status !== "pending") return res.status(400).json({ message: "Request already processed" });

    request.status = "declined";
    await request.save();

    await Transaction.create({
      user: request.user,
      type: "crypto",
      subtype: request.type,
      status: "declined",
      crypto: request.crypto,
      amount: request.amount,
      network: request.network,
      walletAddress: request.walletAddress,
      requestId: request._id,
    });

    res.json({ message: "Crypto request declined and logged." });
  } catch (err) {
    console.error("Error declining crypto request:", err);
    res.status(500).json({ message: "Failed to decline crypto request" });
  }
};

// Get all crypto requests
exports.getAllCryptoRequests = async (req, res) => {
  try {
    const requests = await CryptoRequest.find().sort({ date: -1 });

    // Optionally populate user email for admin clarity
    const populatedRequests = await Promise.all(
      requests.map(async (request) => {
        const user = await User.findById(request.user);
        return {
          ...request.toObject(),
          userEmail: user?.email || "Unknown"
        };
      })
    );

    res.json(populatedRequests);
  } catch (err) {
    console.error("Error fetching crypto requests:", err);
    res.status(500).json({ message: "Failed to fetch crypto requests" });
  }
};

