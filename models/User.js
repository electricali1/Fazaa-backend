const mongoose = require("mongoose");

function isCompany() {
  return this.accountType === "company";
}

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
    },

    accountType: {
      type: String,
      enum: ["individual", "company"],
      default: "individual",
    },
    companyName: {
      type: String,
      trim: true,
      required: isCompany,
    },
    crNumber: {
      type: String,
      trim: true,
      required: isCompany,
    },

    whatsappNumber: {
      type: String,
      trim: true,
      match: [/^(\+973)?\d{8}$/, "WhatsApp number must be 8 digits (optional +973)"],
    },
    bio: String,
    skills: [String],
    area: String,

    ratingAvg: {
      type: Number,
      default: 0,
    },
    ratingCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);

userSchema.set("toJSON", {
  transform: (document, returnedObject) => {
    delete returnedObject.password;
    return returnedObject;
  },
});

const User = mongoose.model("User", userSchema);

module.exports = User;
