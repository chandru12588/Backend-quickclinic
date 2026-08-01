const express = require("express");
const {
  listAppointments,
  createAppointment,
} = require("../controllers/appointmentController");

const router = express.Router();

router.get("/list", listAppointments);
router.post("/create", createAppointment);

module.exports = router;
