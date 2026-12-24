const jwt = require("jsonwebtoken");

const User = require("../models/User");

// Checks the "Authorization: Bearer <token>" header on protected routes.
async function protect(req, res, next) {
  const header = req.headers.authorization || "";

  if (!header.startsWith("Bearer ")) {
    return res
      .status(401)
      .json({ message: "Not authorized, no token provided", code: "NO_TOKEN" });
  }

  const token = header.slice("Bearer ".length).trim();

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.id).select("-password");

    if (!user) {
      return res
        .status(401)
        .json({ message: "Not authorized, user no longer exists", code: "NO_USER" });
    }

    req.user = user;
    return next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res
        .status(401)
        .json({ message: "Your session has expired, please log in again", code: "TOKEN_EXPIRED" });
    }

    return res
      .status(401)
      .json({ message: "Not authorized, token is invalid", code: "TOKEN_INVALID" });
  }
}

module.exports = protect;
