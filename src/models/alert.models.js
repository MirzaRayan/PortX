import mongoose from "mongoose";

const alertSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  coinId: {
    type: String,
    required: true,
  },
  coinName: String,
  targetPrice: {
    type: Number,
    required: true,
  },

  condition: {
    type: String,
    enum: ["above", "below"],
    required: true,
  },

  isTriggered: {
    type: Boolean,
    default: false,
  },
}, { timestamps: true }
);

export const Alert = mongoose.model("Alert", alertSchema);