import { Router } from "express";
import UserController from "../controllers/user_controller";

const userRouter = Router();

// Auth routes
userRouter.post("/signup", UserController.signup);
userRouter.post("/login", UserController.login);

// Solved problems routes (must come before /:id route)
userRouter.get("/:email/solved", UserController.getSolvedProblems);
userRouter.post("/:email/solved", UserController.updateSolvedProblems);

// User routes
userRouter.get("/:id", UserController.getUserById);
userRouter.get("/", UserController.getAllUsers);

export default userRouter;
