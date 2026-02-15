import { NextFunction, Request, Response } from "express";
import Question from "../models/problemModel";

class ProblemController {
  static async getAllProblems(req: Request, res: Response, next: NextFunction) {
    try {
      // Get limit from query params, default to 50
      const limit = parseInt(req.query.limit as string) || 50;
      
      if (limit < 1 || limit > 500) {
        return res.status(400).json({ 
          error: "Limit must be between 1 and 500",
          success: false 
        });
      }
      
      const problems = await Question.find({}).limit(limit).select("-examples -description");
      
      return res.status(200).json({ 
        message: "Success",
        success: true,
        data: problems,
        count: problems.length
      });
    } catch (err: any) {
      console.error("Get all problems error:", err);
      return res.status(500).json({ 
        error: err.message || "Internal server error",
        success: false 
      });
    }
  }

  static async getProblem(req: Request, res: Response, next: NextFunction) {
    try {
      const { slug } = req.params;
      
      // Validate slug
      if (!slug || slug.trim() === "") {
        return res.status(400).json({ 
          message: "Slug is required",
          success: false 
        });
      }
      
      const problem = await Question.findOne({ slug });
      
      if (!problem) {
        return res.status(404).json({ 
          message: "Problem not found",
          success: false 
        });
      }
      
      return res.status(200).json({
        message: "Success",
        success: true,
        data: problem
      });
    } catch (err: any) {
      console.error("Get problem error:", err);
      return res.status(500).json({ 
        error: err.message || "Internal server error",
        success: false 
      });
    }
  }

  static async postProblem(req: Request, res: Response, next: NextFunction) {
    try {
      const { title, description, tags, company, number, level, examples, slug } = req.body;

      // Validation
      if (!title || !description || !number || !level || !slug) {
        return res.status(400).json({ 
          error: "Missing required fields: title, description, number, level, slug",
          success: false 
        });
      }

      // Check if problem with same slug already exists
      const existingProblem = await Question.findOne({ slug });
      if (existingProblem) {
        return res.status(409).json({ 
          error: "Problem with this slug already exists",
          success: false 
        });
      }

      const newQuestion = new Question({
        title,
        description,
        tags: tags || [],
        company: company || [],
        number,
        level,
        slug,
        examples: examples || [],
      });

      const savedQuestion = await newQuestion.save();

      return res.status(201).json({ 
        message: "Problem created successfully",
        success: true,
        data: savedQuestion 
      });
    } catch (err: any) {
      console.error("Post problem error:", err);
      return res.status(500).json({ 
        error: err.message || "Internal server error",
        success: false 
      });
    }
  }
}

export default ProblemController;
