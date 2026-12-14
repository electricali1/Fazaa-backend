const jwt = require("jsonwebtoken");

// checks the "Authorization: Bearer <token>" header
// if the token is valid, the user info goes into req.user
function verifyToken(req, res, next) {
  try {
    const token = req.headers.authorization.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // decoded = { _id, username, accountType, iat, exp }
    req.user = decoded;
    next();
  } catch (err) {
    // no header, wrong format, bad or expired token
    res.status(401).json({ err: "Invalid token" });
  }
}

module.exports = verifyToken;
