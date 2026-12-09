const mongoose = require("mongoose");

// returns true when this user is a company (used for "required only if company")
function isCompany() {
  return this.accountType === "company";
}

const userSchema = new mongoose.Schema(
  {
    // login info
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
    // hashed with bcrypt in the auth controller, never the plain password
    password: {
      type: String,
      required: true,
    },

    // account type: a normal person or a company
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
    // CR = Commercial Registration number of the company
    crNumber: {
      type: String,
      trim: true,
      required: isCompany,
    },

    // profile info
    // Bahrain number: 8 digits, can start with +973
    whatsappNumber: {
      type: String,
      trim: true,
      match: [/^(\+973)?\d{8}$/, "WhatsApp number must be 8 digits (optional +973)"],
    },
    bio: String,
    skills: [String],
    area: String, // e.g. Manama, Riffa, Muharraq

    // rating, updated by the reviews controller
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

// never send the password back in JSON responses
userSchema.set("toJSON", {
  transform: (document, returnedObject) => {
    delete returnedObject.password;
    return returnedObject;
  },
});

const User = mongoose.model("User", userSchema);

module.exports = User;
