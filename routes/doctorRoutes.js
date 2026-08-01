const express = require("express");

const {
  registerDoctor,
  listDoctors,
  updateDoctorStatus,
} = require("../controllers/doctorController");

const router = express.Router();

router.get("/list", listDoctors);
router.post("/register", registerDoctor);
router.patch("/:id/status", updateDoctorStatus);

module.exports = router;