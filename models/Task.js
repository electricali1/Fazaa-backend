const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    tags: [String],

    paymentType: {
      type: String,
      enum: ["per_task", "per_hour"],
      required: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },

    estimatedTime: {
      type: Number,
      min: 1,
    },
    workersNeeded: {
      type: Number,
      min: 1,
      default: 1,
    },

    area: String,
    locationLink: {
      type: String,
      trim: true,
      match: [/^https:\/\/(www\.)?(google\.com\/maps|maps\.google\.com|maps\.app\.goo\.gl|goo\.gl\/maps)/, "Location must be a Google Maps link"],
    },
    scheduledFor: Date,
    deadline: Date,

    status: {
      type: String,
      enum: ["open", "full", "done"],
      default: "open",
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

taskSchema.index({ title: "text", description: "text", tags: "text" });

const Task = mongoose.model("Task", taskSchema);

module.exports = Task;
