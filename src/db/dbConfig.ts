import mongoose, { ConnectOptions } from "mongoose";
import dns from "dns";

// Configure DNS to use Google's public DNS as fallback
dns.setServers(["8.8.8.8", "8.8.4.4"]);
dns.setDefaultResultOrder("ipv4first");

const connectToDB = async () => {
  try {
    const options: ConnectOptions = {
      retryWrites: true,
      w: "majority",
    };

    await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/prepmeister", options);
    
    const connection = mongoose.connection;

    connection.on("connected", () => {
      console.log("✅ Connected to MongoDB successfully");
    });
    
    connection.on("error", (err) => {
      console.error("❌ MongoDB connection error:", err.message);
      process.exit(0);
    });
  } catch (err: any) {
    console.error("❌ Error connecting to database:", err.message);
    process.exit(1);
  }
};

export { connectToDB };
