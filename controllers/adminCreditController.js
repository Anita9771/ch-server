const CreditRequest = require('../models/CreditRequest');
const User = require('../models/User');
const Transaction = require('../models/Transaction');

// GET /api/admin/credits
exports.getAllCreditRequests = async (req, res) => {
  try {
    const requests = await CreditRequest.find().sort({ date: -1 });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch credit requests." });
  }
};

// POST /api/admin/credits/accept/:id
exports.acceptCreditRequest = async (req, res) => {
  try {
    const request = await CreditRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: "Request not found" });

    request.status = "accepted";
    await request.save();
    res.json({ message: "Request accepted" });
  } catch (err) {
    res.status(500).json({ message: "Failed to accept request" });
  }
};

// POST /api/admin/credits/decline/:id
exports.declineCreditRequest = async (req, res) => {
  try {
    const request = await CreditRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: "Request not found" });

    request.status = "declined";
    await request.save();
    res.json({ message: "Request declined" });
  } catch (err) {
    res.status(500).json({ message: "Failed to decline request" });
  }
};

// POST /api/admin/credits/credit
exports.creditUser = async (req, res) => {
  const { userId, amount } = req.body;

  if (!userId || !amount) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  if (amount <= 0) {
    return res.status(400).json({ message: "Amount must be positive" });
  }

  try {
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    // Record transaction
    const transaction = new Transaction({
      user,
      amount,
      type: "credit",
      status: "completed",
      description: "Admin credit"
    });
    await transaction.save();

    // Update balance atomically
    await User.findByIdAndUpdate(userId, {
      $inc: { balance: amount }
    });

    res.json({ message: "User credited successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to credit user" });
  }
};



