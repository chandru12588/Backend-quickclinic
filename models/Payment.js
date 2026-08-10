const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    patientMobile: { type: String, required: true, index: true },
    description: { type: String, required: true },
    amount: { type: Number, required: true, min: 1 },
    currency: { type: String, default: "INR" },
    status: { type: String, enum: ["created", "paid", "failed", "cancelled"], default: "created" },
    razorpayPaymentLinkId: { type: String, required: true, unique: true },
    razorpayPaymentId: { type: String, default: "" },
    checkoutUrl: { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Payment", paymentSchema);
