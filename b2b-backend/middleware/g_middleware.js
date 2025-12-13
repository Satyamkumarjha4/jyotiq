const jwt = require("jsonwebtoken");

/**
 * Global authentication middleware for new chat system
 * Uses JWT token to authenticate users
 */
module.exports.g_authenticate = async (req, res, next) => {
  try {
    // 1. Get token from header
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: "Access denied. No authorization header provided."
      });
    }

    // Support both "Bearer <token>" and direct token
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : authHeader;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Access denied. No token provided."
      });
    }

    // 2. Verify JWT
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET_KEY || process.env.JWT_SECRET);
    } catch (jwtError) {
      if (jwtError.name === "TokenExpiredError") {
        return res.status(401).json({
          success: false,
          message: "Token has expired. Please login again."
        });
      }
      if (jwtError.name === "JsonWebTokenError") {
        return res.status(401).json({
          success: false,
          message: "Invalid token format."
        });
      }
      throw jwtError;
    }

    // 3. Extract user ID from decoded token
    // Support both 'id' and 'user_id' fields
    const userId = decoded.id || decoded.user_id || decoded.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Invalid token. User ID not found in token."
      });
    }

    // 4. Try to get user from MongoDB (primary user system)
    // Only try MongoDB if userId looks like a MongoDB ObjectId (24 hex characters)
    try {
      const mongoose = require("mongoose");
      const isValidObjectId = mongoose.Types.ObjectId.isValid(userId);
      
      if (isValidObjectId) {
        const User = require("../models/User");
        const user = await User.findById(userId);

        if (user) {
          req.user = user;
          req.userId = userId;
          return next();
        }
      } else {
        // userId is not a valid MongoDB ObjectId (likely a Prisma integer ID)
        // Skip MongoDB lookup and try Prisma instead
      }
    } catch (mongoError) {
      // Only log if it's not a cast error (expected for non-ObjectId strings)
      if (!mongoError.message.includes("Cast to ObjectId")) {
        console.warn("[G_AUTH] MongoDB user lookup failed:", mongoError.message);
      }
    }

    // 5. If MongoDB user not found, try Prisma (Astroraag system)
    try {
      const { PrismaClient } = require("@prisma/client");
      const prisma = new PrismaClient();

      // Try sso_login table (Astroraag)
      const astroraagUser = await prisma.sso_login.findUnique({
        where: { id: parseInt(userId) },
        select: {
          id: true,
          parentAccountId: true,
          name: true,
          email: true,
          mobile_no: true,
          account_status: true,
        },
      });

      if (astroraagUser) {
        req.user = {
          _id: astroraagUser.parentAccountId || astroraagUser.id.toString(),
          id: astroraagUser.id,
          name: astroraagUser.name,
          email: astroraagUser.email,
          mobile: astroraagUser.mobile_no,
          isAstroraagUser: true,
        };
        req.userId = userId;
        await prisma.$disconnect();
        return next();
      }

      await prisma.$disconnect();
    } catch (prismaError) {
      console.warn("[G_AUTH] Prisma user lookup failed:", prismaError.message);
    }

    // 6. If no user found in either system, return error
    return res.status(401).json({
      success: false,
      message: "Invalid token. User not found."
    });

  } catch (error) {
    console.error("[G_AUTH] Authentication error:", error);
    return res.status(500).json({
      success: false,
      message: "Authentication failed: " + (error.message || "Internal server error"),
    });
  }
};
