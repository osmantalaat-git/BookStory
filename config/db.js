const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");
  } catch (error) {
    console.error("MongoDB connection error:", error.message);
    console.error("Check MONGO_URI in .env and your network/Atlas access.");
    throw error;
  }
};

module.exports = connectDB;
