import { Request, Response, NextFunction } from "express";
import axios from "axios";

class SubmissionController {
  private static getRapidApiConfig() {
    const key =
      process.env.X_RapidAPI_Key ||
      process.env.X_RAPIDAPI_KEY ||
      process.env.RAPID_API_KEY;
    const host =
      process.env.X_RapidAPI_Host ||
      process.env.X_RAPIDAPI_HOST ||
      process.env.RAPID_API_HOST ||
      "judge0-ce.p.rapidapi.com";

    return { key, host };
  }

  static postSubmission = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const { language_id, source_code, stdin, expected_output } = req.body;
      const { key, host } = SubmissionController.getRapidApiConfig();

      if (!key) {
        return res.status(500).json({
          success: false,
          message: "RapidAPI key is not configured on backend",
        });
      }

      if (!language_id || !source_code) {
        return res.status(400).json({
          success: false,
          message: "language_id and source_code are required",
        });
      }

      const sub = await axios({
        method: "POST",
        url: "https://judge0-ce.p.rapidapi.com/submissions",
        params: {
          base64_encoded: "false",
          wait: "false",
          fields: "*",
        },
        headers: {
          "Content-Type": "application/json",
          "X-RapidAPI-Key": key,
          "X-RapidAPI-Host": host,
        },
        data: {
          language_id: language_id,
          source_code: source_code,
          stdin: stdin,
          expected_output:expected_output,
        },
      });

      return res.status(200).json({ message: "submission done", success: true, res: sub.data });
    } catch (err: any) {
      const status = err?.response?.status || 500;
      const details = err?.response?.data || err?.message || err;
      return res.status(status).json({
        success: false,
        message: "failed",
        error: details,
      });
    }
  };

  static getSubmission = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { submissionToken, token } = req.body;
      const resolvedToken = submissionToken || token;
      const { key, host } = SubmissionController.getRapidApiConfig();

      if (!key) {
        return res.status(500).json({
          success: false,
          message: "RapidAPI key is not configured on backend",
        });
      }

      if (!resolvedToken) {
        return res.status(400).json({
          success: false,
          message: "submissionToken is required",
        });
      }

      const sub = await axios({
        method: "GET",
        url: `https://judge0-ce.p.rapidapi.com/submissions/${resolvedToken}`,
        params: {
          base64_encoded: "false",
          wait: "false",
          fields: "*",
        },
        headers: {
          "Content-Type": "application/json",
          "X-RapidAPI-Key": key,
          "X-RapidAPI-Host": host,
        },
      });

      return res.status(200).json({ output: sub.data, success: true });
    } catch (err: any) {
      const status = err?.response?.status || 500;
      const details = err?.response?.data || err?.message || err;
      return res.status(status).json({ message: "error", success: false, error: details });
    }
  };
}

export default SubmissionController;
