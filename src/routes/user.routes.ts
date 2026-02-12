import { Router } from "express";
import UserController from "../controllers/user_controller";

const userRouter = Router();

// Auth routes
userRouter.post("/signup", UserController.signup);
userRouter.post("/login", UserController.login);

// User routes
userRouter.get("/:id", UserController.getUserById);
userRouter.get("/", UserController.getAllUsers);

export default userRouter;
