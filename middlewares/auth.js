const config = require("config");
const jwt = require("jsonwebtoken");

function optionalAuth(req, res, next) {
  const header = req.headers.authorization;

  if (!header) return next();

  if (!header.startsWith("Bearer "))
    return res.status(401).json({ message: "Authentication required" });

  verifyToken(header, req, res, next);
}

function requireAuth(req, res, next) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer "))
    return res.status(401).json({ message: "Authentication required" });

  verifyToken(header, req, res, next);
}

function verifyToken(header, req, res, next) {
  try {
    const token = header.split(" ")[1];
    const decoded = jwt.verify(token, config.get("jwtSecret"));

    req.user = decoded;

    next();
  } catch (error) {
    return res.status(401).json({ message: "Authentication required" });
  }
}

module.exports = { optionalAuth, requireAuth, verifyToken };
