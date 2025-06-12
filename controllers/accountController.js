const User = require('../models/User');

exports.getAccountSummary = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("balance crypto name email");
    if (!user) return res.status(404).json({ message: "User not found" });

    res.json({
      balance: user.balance,
      crypto: user.crypto,
      name: user.firstName,
      email: user.email,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

