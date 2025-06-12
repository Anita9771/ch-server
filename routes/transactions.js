// const express = require("express");
// const router = express.Router();
// const Transaction = require("../models/Transaction");
// const { protect } = require("../middleware/authMiddleware");

// // GET /api/user/transactions?currency=btc&page=1&limit=10&from=2024-01-01&to=2024-12-31
// router.get("/transactions", protect, async (req, res) => {
//   try {
//     const { page = 1, limit = 10, currency, from, to } = req.query;
//     const userId = req.user.id;

//     const filter = { userId };

//     if (currency) filter.currency = currency;
//     if (from || to) {
//       filter.date = {};
//       if (from) filter.date.$gte = new Date(from);
//       if (to) filter.date.$lte = new Date(to);
//     }

//     const total = await Transaction.countDocuments(filter);
//     const transactions = await Transaction.find(filter)
//       .sort({ date: -1 })
//       .skip((page - 1) * limit)
//       .limit(parseInt(limit));

//     res.json({ total, page: parseInt(page), limit: parseInt(limit), transactions });
//   } catch (err) {
//     console.error("Failed to fetch user transactions", err);
//     res.status(500).json({ message: "Failed to fetch transactions" });
//   }
// });

// module.exports = router;

const express = require("express");
const router = express.Router();
const { getUserTransactions } = require("../controllers/transactionController");
// const authMiddleware = require("../middleware/auth");
const { protect } = require("../middleware/authMiddleware");

router.get("/transactions", protect, getUserTransactions);

module.exports = router;

