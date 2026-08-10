const express = require("express");
const { createPaymentLink, listPayments } = require("../controllers/paymentController");

const router = express.Router();
router.get("/list", listPayments);
router.post("/create-link", createPaymentLink);

module.exports = router;
