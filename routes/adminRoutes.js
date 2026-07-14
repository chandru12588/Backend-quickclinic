const express = require("express");
const { loginAdmin, changePassword, resetPassword } = require("../controllers/adminController");

const router = express.Router();

router.post("/login", loginAdmin);
router.post("/change-password", changePassword);
router.post("/reset-password", resetPassword);

module.exports = router;
