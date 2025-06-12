const TransferRequest = require('../models/TransferRequest');
const User = require('../models/User');

exports.initiateTransfer = async (req, res) => {
  const { amount, type, accountNumber, bankName, accountName } = req.body;
  const user = req.user;

  if (!['withdraw', 'credit'].includes(type)) {
    return res.status(400).json({ message: "Invalid transfer type" });
  }

  if (type === 'withdraw' && user.balance < amount) {
    return res.status(400).json({ message: "Insufficient balance" });
  }

  const transfer = new TransferRequest({
    user: user._id,
    type,
    amount,
    accountNumber,
    bankName,
    accountName,
  });

  await transfer.save();
  res.status(201).json({ message: "Transfer request submitted for approval" });
};

exports.getAccountBalance = async (req, res) => {
  res.json({ balance: req.user.balance });
};
