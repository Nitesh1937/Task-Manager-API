const mongoose = require("mongoose");

async function initializeDatabase() {
  const connectionUri = process.env.MONGO_URI;

  if (!connectionUri) {
    console.error("Missing MONGO_URI environment variable.");
    process.exit(1);
  }

  try {
    await mongoose.connect(connectionUri);
    console.log("Connected to MongoDB.");
  } catch (err) {
    console.error("Database connection error:", err.message);
    process.exit(1);
  }
}

module.exports = initializeDatabase;
