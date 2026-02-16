import user from "../models/userModel";
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

class UserController {
  // Signup Controller
  static async signup(req: any, res: any) {
    try {
      const { username, email, password } = req.body;

      // Validation
      if (!username || !email || !password) {
        return res.status(400).json({ error: "All fields are required" });
      }

      // Check if user already exists
      const existingUser = await user.findOne({ $or: [{ email }, { username }] });
      if (existingUser) {
        return res.status(409).json({ error: "User already exists" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create new user
      const newUser = new user({
        username,
        email,
        password: hashedPassword,
      });

      await newUser.save();

      return res.status(201).json({
        message: "User registered successfully",
        user: {
          _id: newUser._id,
          username: newUser.username,
          email: newUser.email,
        },
      });
    } catch (error: any) {
      console.error("Signup error:", error);
      return res.status(500).json({ error: error.message || "Internal server error" });
    }
  }

  // Login Controller
  static async login(req: any, res: any) {
    try {
      const { email, password } = req.body;

      // Validation
      if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required" });
      }

      // Find user
      const userDoc = await user.findOne({ email });
      if (!userDoc) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      // Compare password
      const isPasswordValid = await bcrypt.compare(password, userDoc.password);
      if (!isPasswordValid) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      // Generate JWT token
      const token = jwt.sign(
        { userId: userDoc._id, email: userDoc.email },
        process.env.TOKEN_SECRET || "default_secret",
        { expiresIn: "7d" }
      );

      return res.status(200).json({
        message: "Login successful",
        token,
        user: {
          _id: userDoc._id,
          username: userDoc.username,
          email: userDoc.email,
        },
      });
    } catch (error: any) {
      console.error("Login error:", error);
      return res.status(500).json({ error: error.message || "Internal server error" });
    }
  }

  // Get user by ID
  static async getUserById(req: any, res: any) {
    try {
      const { id } = req.params;
      const userDoc = await user.findById(id).select("-password");

      if (!userDoc) {
        return res.status(404).json({ error: "User not found" });
      }

      return res.status(200).json(userDoc);
    } catch (error: any) {
      console.error("Get user error:", error);
      return res.status(500).json({ error: error.message || "Internal server error" });
    }
  }

  // Get all users
  static async getAllUsers(req: any, res: any) {
    try {
      const users = await user.find().select("-password");
      return res.status(200).json(users);
    } catch (error: any) {
      console.error("Get all users error:", error);
      return res.status(500).json({ error: error.message || "Internal server error" });
    }
  }

  // Get solved problems by email
  static async getSolvedProblems(req: any, res: any) {
    try {
      const { email } = req.params;
      
      if (!email) {
        return res.status(400).json({ error: "Email is required" });
      }

      const userDoc = await user.findOne({ email }).select("solved");
      
      if (!userDoc) {
        return res.status(404).json({ error: "User not found" });
      }

      return res.status(200).json({ solved: userDoc.solved || [] });
    } catch (error: any) {
      console.error("Get solved problems error:", error);
      return res.status(500).json({ error: error.message || "Internal server error" });
    }
  }

  // Update solved problems by email
  static async updateSolvedProblems(req: any, res: any) {
    try {
      const { email } = req.params;
      const { problemId } = req.body;
      
      if (!email) {
        return res.status(400).json({ error: "Email is required" });
      }

      if (!problemId && problemId !== 0) {
        return res.status(400).json({ error: "Problem ID is required" });
      }

      const userDoc = await user.findOne({ email });
      
      if (!userDoc) {
        return res.status(404).json({ error: "User not found" });
      }

      // Initialize solved array if it doesn't exist
      if (!userDoc.solved) {
        userDoc.solved = [];
      }

      // Add problemId if not already in the array
      if (!userDoc.solved.includes(problemId)) {
        userDoc.solved.push(problemId);
        await userDoc.save();
      }

      return res.status(200).json({ 
        message: "Solved problems updated successfully",
        solved: userDoc.solved 
      });
    } catch (error: any) {
      console.error("Update solved problems error:", error);
      return res.status(500).json({ error: error.message || "Internal server error" });
    }
  }
}

const fetchAllUsers = async () => {
  const users = await user.find();
  return users;
};

export { fetchAllUsers };
export default UserController;