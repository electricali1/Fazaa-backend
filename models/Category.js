const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
  {
    // main categories only (no sub-categories), e.g. "Delivery"
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
  },
  { timestamps: true },
);

const Category = mongoose.model("Category", categorySchema);

module.exports = Category;
