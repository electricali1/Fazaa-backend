const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    // which task, and who wants to help
    task: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
      required: true,
    },
    helper: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // what the helper sends with the application
    message: String,
    // optional: the helper can ask for a different price (BD)
    proposedPrice: {
      type: Number,
      min: 0,
    },

    // the task owner accepts or rejects
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected"],
      default: "pending",
    },
  },
  { timestamps: true },
);

// a user can apply to the same task only once
applicationSchema.index({ task: 1, helper: 1 }, { unique: true });

const Application = mongoose.model("Application", applicationSchema);

module.exports = Application;
