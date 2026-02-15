import { Router } from "express";
import { ProblemController } from "../controllers";

const problemRouter = Router();

// GET all problems with optional limit parameter
problemRouter.route("/").get(ProblemController.getAllProblems);

// GET a specific problem by slug
problemRouter.route("/:slug").get(ProblemController.getProblem);

// POST - create a new problem (protected - admin only)
problemRouter.route("/").post(ProblemController.postProblem);

export default problemRouter;
