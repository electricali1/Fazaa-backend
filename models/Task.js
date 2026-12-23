const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    // who posted the task and which category it is in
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

    // what the task is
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

    // payment: price is the total if "per_task", or the hourly rate if "per_hour" (in BD)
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

    // estimated time in MINUTES (the frontend converts hours + minutes)
    estimatedTime: {
      type: Number,
      min: 1,
    },
    // how many helpers are needed (1 = only one person)
    workersNeeded: {
      type: Number,
      min: 1,
      default: 1,
    },

    // where and when
    area: String,
    // optional Google Maps link that shows where the task is
    locationLink: {
      type: String,
      trim: true,
      match: [/^https:\/\/(www\.)?(google\.com\/maps|maps\.google\.com|maps\.app\.goo\.gl|goo\.gl\/maps)/, "Location must be a Google Maps link"],
    },
    scheduledFor: Date,
    deadline: Date,

    // open -> full (enough helpers accepted) -> done
    status: {
      type: String,
      enum: ["open", "full", "done"],
      default: "open",
    },
    // soft delete: when the owner deletes a task we set this to true instead of
    // removing it, so its applications, reviews and notifications still point to
    // a real task. Every "get tasks" query must filter { isDeleted: false }.
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

// text index so the search bar can search title, description and tags
taskSchema.index({ title: "text", description: "text", tags: "text" });

const Task = mongoose.model("Task", taskSchema);

module.exports = Task;
