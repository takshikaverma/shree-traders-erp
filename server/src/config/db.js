// import mongoose from 'mongoose';

// export async function connectDatabase() {
//   await mongoose.connect(process.env.MONGO_URI);
//   console.log('MongoDB connected');
// }


import mongoose from "mongoose";

export const connectDatabase = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI;

    if (!mongoUri) {
      throw new Error("MONGODB_URI is missing. Check your server/.env file");
    }

    await mongoose.connect(mongoUri);

    console.log("MongoDB connected successfully");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
};
