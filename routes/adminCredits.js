const express = require("express");
const router = express.Router();
const {
  getAllCreditRequests,
  acceptCreditRequest,
  declineCreditRequest,
  creditUser
} = require("../controllers/adminCreditController");

const protectAdmin = require("../middleware/adminMiddleware");

router.get("/credits", protectAdmin, getAllCreditRequests);
router.post("/credits/accept/:id", protectAdmin, acceptCreditRequest);
router.post("/credits/decline/:id", protectAdmin, declineCreditRequest);
router.post("/credits/credit", protectAdmin, creditUser);

module.exports = router;
