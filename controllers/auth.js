const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const SALT_ROUNDS = 12;

// makes a JWT that holds the basic user info
function createToken(user) {
  const payload = {
    _id: user._id,
    username: user.username,
    accountType: user.accountType,
  };
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "7d" });
}

// POST /auth/sign-up
async function signUp(req, res) {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ err: "Username, email and password are required" });
    }

    if (password.length < 6) {
      return res.status(400).json({ err: "Password must be at least 6 characters" });
    }

    // the model saves username and email in lowercase, so search the same way
    const existingUser = await User.findOne({
      $or: [
        { username: username.toLowerCase().trim() },
        { email: email.toLowerCase().trim() },
      ],
    });
    if (existingUser) {
      return res.status(409).json({ err: "Username or email already taken" });
    }

    // only take the fields we allow (the client can't set ratings)
    const user = await User.create({
      username,
      email,
      password: await bcrypt.hash(password, SALT_ROUNDS),
      accountType: req.body.accountType,
      companyName: req.body.companyName,
      crNumber: req.body.crNumber,
      whatsappNumber: req.body.whatsappNumber,
      bio: req.body.bio,
      skills: req.body.skills,
      area: req.body.area,
      ratingAvg: 0,
      ratingCount: 0,
    });

    res.status(201).json({ token: createToken(user) });
  } catch (error) {
    // mongoose validation error (missing company name, bad whatsapp number...)
    if (error.name === "ValidationError") {
      return res.status(400).json({ err: error.message });
    }
    // duplicate key: someone took the same username/email at the same moment
    if (error.code === 11000) {
      return res.status(409).json({ err: "Username or email already taken" });
    }
    res.status(500).json({ err: error.message });
  }
}

// POST /auth/sign-in
async function signIn(req, res) {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ err: "Username and password are required" });
    }

    const user = await User.findOne({ username: username.toLowerCase().trim() });

    // same message for wrong username or wrong password (don't tell which one)
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ err: "Invalid credentials" });
    }

    res.status(200).json({ token: createToken(user) });
  } catch (error) {
    res.status(500).json({ err: error.message });
  }
}

// GET /auth/me (protected): returns the user saved in the token
function me(req, res) {
  res.status(200).json(req.user);
}

module.exports = { signUp, signIn, me };
