import express, {
  Application,
  Express,
  Request,
  Response,
  NextFunction,
} from "express";
import dotenv from "dotenv";
import cors from "cors";
import { 
  backendRouter, 
  problemRouter, 
  submissionRouter, 
  chatRouter, 
  messageRouter, 
  userRouter 
} from "./routes";
import errorHandler from "./middlewares/error_handler";
import { connectToDB } from "./db/dbConfig";
import path from "path";
import bodyParser from "body-parser";
import { corsOptions } from "./config/cors_config";

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, "../.env") });

class App {
  public readonly app: Express;
  
  constructor() {
    this.app = express();
    this.initializeMiddlewares();
    this.initializeRoutes();
    this.initializeErrorHandling();
  }

  private initializeMiddlewares(): void {
    // Connect to MongoDB
    connectToDB();
    
    // Body parsing middleware
    this.app.use(bodyParser.json());
    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: true }));
    
    // CORS middleware
    this.app.use(cors(corsOptions));
    
    // View engine setup
    this.app.set("view engine", "ejs");
  }

  private initializeRoutes(): void {
    // API Routes
    this.app.use('/', backendRouter);
    this.app.use("/api/users", userRouter);
    this.app.use("/api/v1/problems", problemRouter);
    this.app.use("/api/v1/submissions", submissionRouter);
    this.app.use('/api/v1/chats', chatRouter);
    this.app.use('/api/v1/messages', messageRouter);
    
    // Health check endpoint for Render
    this.app.get('/health', (_req, res) => {
      res.status(200).json({ 
        status: 'ok', 
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV 
      });
    });
  }

  private initializeErrorHandling(): void {
    // Error handling middleware (must be last)
    this.app.use(errorHandler);
  }
}

export const app = new App().app;