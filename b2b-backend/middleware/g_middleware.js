const jwt = require("jsonwebtoken");
const prisma = require("../config/prismaClient"); // adjust path if needed

module.exports.g_authenticate = async (req, res, next) => {
  try {
    // 1. Get token from header
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Access denied. No token provided."
      });
    }

    // 2. Verify JWT
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // decoded.user_id will come from your login controller
    const user = await prisma.sso_user_table.findUnique({
      where: { user_id: decoded.user_id },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid token. User not found."
      });
    }

    // attach user to req for use in controllers
    req.user = user;

    next(); // continue to controller

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized: " + error.message,
    });
  }
};
