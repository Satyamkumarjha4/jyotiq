const jwt = require("jsonwebtoken");
const prisma = require("../config/prismaClient");

module.exports.g_authenticate = async (req, res, next) => {
  try {
    console.log("[AUTH] Incoming request:", req.method, req.originalUrl);

    /* ---------------------------------
       1️⃣ Extract JWT
    ---------------------------------- */
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authorization header missing or invalid"
      });
    }

    const token = authHeader.split(" ")[1];

    /* ---------------------------------
       2️⃣ Verify JWT
    ---------------------------------- */
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      console.error("[AUTH] JWT verification failed:", err.message);
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token"
      });
    }

    console.log("[AUTH] Decoded JWT:", decoded);

    /* ---------------------------------
       3️⃣ AUTH USER ID (for authorization)
       → Comes from JWT
    ---------------------------------- */
    const authUserId = Number(decoded.user_id);

    if (!Number.isInteger(authUserId)) {
      return res.status(401).json({
        success: false,
        message: "Invalid auth user ID in token"
      });
    }

    console.log("[AUTH] authUserId (JWT):", authUserId);

    /* ---------------------------------
       4️⃣ MAP TO BUSINESS USER (SSO LOGIN)
       → THIS IS INTENTIONAL
       → 393 (auth) → 321 (user data)
    ---------------------------------- */
    const ssoUser = await prisma.sso_login.findUnique({
      where: { parentAccountId: String(authUserId) },
      select: {
        id: true,              // 🔥 321 → USED EVERYWHERE ELSE
        name: true,
        email: true,
        account_status: true
      }
    });

    if (!ssoUser) {
      return res.status(401).json({
        success: false,
        message: "Mapped user not found in SSO system"
      });
    }

    if (ssoUser.account_status !== "active") {
      return res.status(403).json({
        success: false,
        message: "User account is not active"
      });
    }

    /* ---------------------------------
       5️⃣ Attach CONTEXT (VERY IMPORTANT)
    ---------------------------------- */
    req.authUserId = authUserId; // 🔐 for authorization / audit
    req.userId = ssoUser.id;     // 📊 for ALL data operations (kundali, chat, tokens)

    req.user = {
      id: ssoUser.id,
      name: ssoUser.name,
      email: ssoUser.email
    };

    console.log("[AUTH] Auth context resolved →", {
      authUserId: req.authUserId,
      userId: req.userId
    });

    next();

  } catch (err) {
    console.error("[AUTH] Fatal authentication error:", err);
    return res.status(500).json({
      success: false,
      message: "Authentication failed"
    });
  }
};
