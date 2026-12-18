const Category = require("../models/Category");

// GET /categories: all categories, A to Z
async function index(req, res) {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.status(200).json(categories);
  } catch (error) {
    res.status(500).json({ err: error.message });
  }
}

module.exports = { index };
