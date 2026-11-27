
const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    console.log("Connecting to MongoDB Atlas using IPv4...");

    await mongoose.connect(process.env.MONGO_URI, {
      family: 4,
      serverSelectionTimeoutMS: 15000,
      connectTimeoutMS: 15000,
      tls: true,
      minHeartbeatFrequencyMS: 1000,
    });

    console.log(
      "MongoDB connected:",
      mongoose.connection.host
    );

  } catch (error) {
    console.error("MongoDB connection failed!");
    console.error(error);

    throw error;
  }
};

module.exports = connectDB;
