require("dotenv").config();
const mongoose = require("mongoose");
const connectToDB = require("../config/db.js");
const Category = require("../models/Category.js");

const categoryNames = [
  "Electrical Engineering",
  "Programming",
  "Design",
  "Delivery",
  "Moving & Lifting",
  "Tutoring",
  "Cleaning",
  "Other",
];

async function seedCategories() {
  await connectToDB();

  if (mongoose.connection.readyState !== 1) {
    process.exit(1);
  }

  for (const name of categoryNames) {
    const exists = await Category.findOne({ name });
    if (exists) {
      console.log(`Already exists: ${name}`);
    } else {
      await Category.create({ name });
      console.log(`Created: ${name}`);
    }
  }

  await mongoose.connection.close();
  console.log("Done. Connection closed.");
}

seedCategories();
