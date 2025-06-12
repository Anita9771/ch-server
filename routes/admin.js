const express = require("express");
const {
  register,
  login,
  approveUser,
  creditUser,
  getUsers,
  getTransactions,
  updateTransactionStatus,
  setCategoryLimits,
  getAdminProfile,
  getWithdrawals,
  getCredits,
  handleAction,
  updateUserCategory,
  blockUser,
  deleteUser,
  creditCrypto
} = require("../controllers/adminController");
const { protect, adminOnly } = require("../middleware/authMiddleware");
const protectAdmin = require("../middleware/adminMiddleware");

const router = express.Router();

// Apply to all routes
// router.use(protectAdmin);

// Authentication routes
router.post("/register", register); 
router.post("/login", login);

// User management here
router.get("/users", protectAdmin, getUsers);
router.patch("/users/:id/approve", protectAdmin, approveUser);
router.put("/users/:id/category", protectAdmin, updateUserCategory);
router.put("/users/:id/block", protectAdmin, blockUser);
router.delete("/users/:id", protectAdmin, deleteUser);

// Transactions
router.post("/users/:id/credit", protectAdmin, creditUser);
router.get("/transactions", protectAdmin, getTransactions);
router.patch("/transactions/:id/status", protectAdmin, updateTransactionStatus);

// Limits
router.post("/limits", protectAdmin, setCategoryLimits);

// Admin profile
router.get("/profile", protectAdmin, getAdminProfile);

// Transfer requests
router.get("/withdrawals", protectAdmin, getWithdrawals);
router.get("/credits", protectAdmin, getCredits);
router.post("/requests/:type/:action/:id", protectAdmin, handleAction); // /requests/withdraw/accept/123

// Crypto credit
router.post("/crypto/credit", protectAdmin, creditCrypto);

module.exports = router;