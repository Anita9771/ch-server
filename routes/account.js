const express = require("express");
const router = express.Router();
const { getAccountSummary } = require("../controllers/accountController");
const { initiateTransfer, getAccountBalance } = require("../controllers/transferController");
const { protect } = require("../middleware/authMiddleware");

router.get("/summary", protect, getAccountSummary);
router.post("/transfer", protect, initiateTransfer);
router.get("/balance", protect, getAccountBalance);


module.exports = router;
