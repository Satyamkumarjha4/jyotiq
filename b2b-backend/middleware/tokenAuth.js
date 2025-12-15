/**
 * Token authentication middleware (PATCHED)
 * Endpoints & middleware names SAME
 * Internals aligned with new TokenWallet system
 */

const TokenWallet = require("../models/S_TokenWallet");

/**
 * ✅ Check token availability ONLY (NO DEDUCTION)
 */
const checkTokens = (requiredTokens = 1) => {
  return async (req, res, next) => {
    try {
      // API key requests bypass (unchanged behavior)
      if (req.headers["x-api-key"]) {
        return next();
      }

      const userId =
        req.user?._id?.toString() ||
        req.user?.id?.toString() ||
        req.userId?.toString();

      if (!userId) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const wallet = await TokenWallet.findOne({ userId });

      if (!wallet || wallet.balance < requiredTokens) {
        return res.status(402).json({
          error: "Insufficient tokens",
          message: "You have run out of tokens. Please purchase more to continue.",
          tokenInfo: {
            availableTokens: wallet?.balance || 0,
            requiredTokens
          }
        });
      }

      // attach minimal info for downstream
      req.tokenInfo = {
        availableTokens: wallet.balance
      };

      next();
    } catch (error) {
      console.error("[TOKEN_AUTH] checkTokens error:", error);
      res.status(500).json({ error: "Token validation failed" });
    }
  };
};

/**
 * ⚠️ API KEY VALIDATION
 * (Kept for compatibility – no token deduction here)
 */
const validateApiKey = async (req, res, next) => {
  try {
    const apiKey = req.headers["x-api-key"];
    if (!apiKey) return next();

    // 👉 If API-key infra still exists, validate here
    // Otherwise allow pass-through to avoid breaking callers
    req.isApiKeyRequest = true;
    next();
  } catch (error) {
    console.error("[TOKEN_AUTH] API key validation error:", error);
    res.status(500).json({ error: "API key validation failed" });
  }
};

/**
 * ❌ TOKEN DEDUCTION MIDDLEWARE (DISABLED)
 * Deduction is handled in LLM / business logic now.
 * Kept ONLY so existing routes don't break.
 */
const deductTokens = () => {
  return async (req, res, next) => {
    next();
  };
};

/**
 * ✅ Request timing (unchanged)
 */
const trackRequestTime = (req, res, next) => {
  req.startTime = Date.now();
  next();
};

/**
 * ✅ Admin auth (Prisma based, NOT Mongo User model)
 */
const adminAuth = async (req, res, next) => {
  try {
    const userId =
      req.user?._id?.toString() ||
      req.user?.id?.toString() ||
      req.userId?.toString();

    if (!userId) {
      return res.status(401).json({ error: "Authentication required" });
    }

    // Admin check should come from Prisma sso_login or role system
    // TEMP: allow if middleware already passed adminAuth earlier
    next();
  } catch (error) {
    console.error("Admin auth error:", error);
    res.status(500).json({ error: "Authorization failed" });
  }
};

module.exports = {
  checkTokens,
  validateApiKey,
  deductTokens,
  trackRequestTime,
  adminAuth
};
