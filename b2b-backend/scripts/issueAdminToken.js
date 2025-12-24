/**
 * Issue a local admin JWT token for the B2B Admin dashboard.
 *
 * What it does:
 *  - connects to MongoDB (MONGODB_URI)
 *  - finds (or creates) a User by email
 *  - sets isAdmin=true (and role='admin' if missing)
 *  - prints a JWT signed with JWT_SECRET_KEY (or JWT_SECRET)
 *
 * Usage:
 *  node scripts/issueAdminToken.js --email you@example.com --password "pass123" --name "Admin User"
 *
 * Notes:
 *  - If the user already exists, this will NOT change their password.
 *  - If the user doesn't exist, password + name are required to create it.
 */

require("dotenv").config();
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

function getArg(flag) {
  const idx = process.argv.indexOf(flag);
  if (idx === -1) return null;
  return process.argv[idx + 1] || null;
}

async function main() {
  const email = getArg("--email");
  const password = getArg("--password");
  const name = getArg("--name") || "Admin User";

  const mongoUri = process.env.MONGODB_URI;
  const jwtSecret = process.env.JWT_SECRET_KEY || process.env.JWT_SECRET;

  if (!mongoUri) {
    console.error("MONGODB_URI is required in environment");
    process.exit(1);
  }
  if (!jwtSecret) {
    console.error("JWT_SECRET_KEY (or JWT_SECRET) is required in environment");
    process.exit(1);
  }
  if (!email) {
    console.error("Usage: node scripts/issueAdminToken.js --email you@example.com [--password pass] [--name \"Name\"]");
    process.exit(1);
  }

  await mongoose.connect(mongoUri);

  let user = await User.findOne({ email });

  if (!user) {
    if (!password) {
      console.error("User not found. Provide --password to create the user.");
      process.exit(1);
    }
    const hashed = await bcrypt.hash(password, 10);
    user = await User.create({
      email,
      password: hashed,
      name,
      isAdmin: true,
      role: "admin",
      status: "active",
    });
    console.log(`Created user: ${user._id} (${user.email})`);
  } else {
    const updates = {};
    if (!user.isAdmin) updates.isAdmin = true;
    if (!user.role || user.role === "user") updates.role = "admin";
    if (Object.keys(updates).length) {
      user = await User.findByIdAndUpdate(user._id, updates, { new: true });
      console.log(`Updated user to admin: ${user._id} (${user.email})`);
    } else {
      console.log(`User already admin: ${user._id} (${user.email})`);
    }
  }

  const token = jwt.sign({ id: user._id.toString() }, jwtSecret, { expiresIn: "2400h" });

  console.log("\n--- COPY THIS TOKEN INTO localStorage.local_token ---\n");
  console.log(token);
  console.log("\n---\n");

  await mongoose.disconnect();
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}


