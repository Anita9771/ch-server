const express = require("express");
const router = express.Router();
const {
  getAllCryptoRequests,
  acceptCryptoRequest,
  declineCryptoRequest
} = require("../controllers/adminCryptoController");

const protectAdmin = require("../middleware/adminMiddleware");

router.get("/crypto-requests", protectAdmin, getAllCryptoRequests);
router.post("/crypto-requests/accept/:id", protectAdmin, acceptCryptoRequest);
router.post("/crypto-requests/decline/:id", protectAdmin, declineCryptoRequest);

module.exports = router;