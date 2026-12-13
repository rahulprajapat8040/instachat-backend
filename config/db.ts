import mongoose from "mongoose";

export const connectDB = async () => {
  mongoose.connection.on("connected", async () =>
    console.log("Mongo DB Connected"),
  );

  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is not defined");
  }

  await mongoose.connect(process.env.MONGODB_URI);
};
