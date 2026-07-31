const jwt = require("jsonwebtoken");

const getSecret = () => process.env.JWT_SECRET || process.env.SECRET_KEY;

const extractToken = (req) => {
  const header = req.headers.authorization || req.headers.Authorization;
  if (header && typeof header === "string" && header.startsWith("Bearer ")) {
    return header.slice(7).trim();
  }
  if (req.cookies?.token) {
    return req.cookies.token;
  }
  return null;
};

const auth = (requiredRole = null) => {
  return (req, res, next) => {
    const token = extractToken(req);

    if (!token) {
      return res.status(401).json({ message: "Access denied" });
    }

    jwt.verify(token, getSecret(), (err, decoded) => {
      if (err) {
        return res.status(401).json({ message: "Invalid token" });
      }

      req.user = decoded;

      if (requiredRole && decoded.role !== requiredRole) {
        return res.status(403).json({ message: "Access denied" });
      }

      next();
    });
  };
};

const cookieAuth = auth(null);

module.exports = auth;
module.exports.auth = auth;
module.exports.cookieAuth = cookieAuth;
