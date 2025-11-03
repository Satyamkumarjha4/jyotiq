// resetPasswords.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User'); // adjust path as needed

// MongoDB connection string
const MONGO_URI = "mongodb+srv://chanmeetsingh:uNx2a6nEMj4SVROY@cluster0.zf0qz9n.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0"; // replace with your DB

(async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("✅ Connected to MongoDB");

    // Fetch all users
    const users = await User.find({});
    console.log(`Found ${users.length} users`);

    const newPassword = "12345678";
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    let updatedUsers = [];

    for (let user of users) {
      user.password = hashedPassword; // set new hashed password
      await user.save();
      updatedUsers.push({
        id: user._id,
        email: user.email,
        name: user.name,
      });
    }

    console.log("✅ Passwords updated successfully for users:");
    console.table(updatedUsers);

    mongoose.connection.close();
  } catch (error) {
    console.error("❌ Error:", error);
    mongoose.connection.close();
  }
})();
