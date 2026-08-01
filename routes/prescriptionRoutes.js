const express = require("express");
const upload = require("../config/upload");
const {
  listPrescriptions,
  uploadPrescription,
} = require("../controllers/prescriptionController");

const router = express.Router();

router.get("/list", listPrescriptions);
router.post("/upload", upload.single("image"), uploadPrescription);

module.exports = router;
