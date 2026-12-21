const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  // Get token from header
  const token = req.header("Authorization")?.replace("Bearer ", "");

  if (!token) {
    return res.status(401).json({ message: "No token. Access denied!" });
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ message: "Invalid or expired token!" });
  }
};

// Role based middleware
const roleMiddleware = (...roles) => {
  const flattenedRoles = roles.flat();
  return (req, res, next) => {
    if (!flattenedRoles.includes(req.user.role)) {
      console.log(`Permission Denied: User role ${req.user.role} not in allowed roles ${flattenedRoles}`);
      return res.status(403).json({
        message: "Access denied! You do not have permission.",
      });
    }
    next();
  };
};

module.exports = { authMiddleware, roleMiddleware };
