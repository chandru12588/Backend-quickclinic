const express = require("express");
const {
  sendOtp,
  verifyOtp,
  listPatients,
} = require("../controllers/patientController");

const router = express.Router();

router.get("/list", listPatients);
router.post("/send-otp", sendOtp);
router.post("/verify-otp", verifyOtp);

module.exports = router;
