import mongoose from "mongoose";

const watchlistSchema = new mongoose.Schema(
  {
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
    coinSymbol: String,
    coinImg: String,
  },
  { timestamps: true }
);

export const WatchList = mongoose.model("WatchList", watchlistSchema);
