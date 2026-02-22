import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import Chat from "../models/chatModel";

class ChatController {
  static async accessChat(req: Request, res: Response, _next: NextFunction) {
    try {
      const { userId } = req.body;
      if (!userId) {
        return res.status(400).json({ success: false, message: "userId is required" });
      }

      const chats = await Chat.find({
        members: { $elemMatch: { $eq: userId } },
      })
        .populate("creator", "username email")
        .populate("members", "username email")
        .sort({ updatedAt: -1 });

      return res.status(200).json({ success: true, message: "Chats fetched", chats });
    } catch (error: any) {
      return res.status(500).json({
        success: false,
        message: error?.message || "Failed to fetch chats",
      });
    }
  }

  static async createChat(req: Request, res: Response, _next: NextFunction) {
    try {
      const { name, userId } = req.body;
      if (!name || !userId) {
        return res
          .status(400)
          .json({ success: false, message: "name and userId are required" });
      }

      const normalizedName = String(name).trim();
      const existingChat = await Chat.findOne({ name: normalizedName });
      if (existingChat) {
        return res
          .status(409)
          .json({ success: false, message: "Group name already exists" });
      }

      const newChat = await Chat.create({
        name: normalizedName,
        creator: userId,
        members: [userId],
        messages: [],
      });

      const fullChat = await Chat.findById(newChat._id)
        .populate("creator", "username email")
        .populate("members", "username email");

      return res.status(201).json({ success: true, message: "Chat created", chat: fullChat });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error?.message || "Error occured" });
    }
  }

  static async joinChat(req: Request, res: Response, _next: NextFunction) {
    try {
      const { chatId, name, userId } = req.body;
      if (!userId || (!chatId && !name)) {
        return res
          .status(400)
          .json({ success: false, message: "userId and chatId/name are required" });
      }

      const query =
        chatId && mongoose.Types.ObjectId.isValid(chatId)
          ? { _id: chatId }
          : { name: String(name || "").trim() };

      const chat = await Chat.findOne(query);
      if (!chat) {
        return res.status(404).json({ success: false, message: "Chat not found" });
      }

      const alreadyMember = chat.members.some(
        (memberId) => String(memberId) === String(userId)
      );
      if (!alreadyMember) {
        chat.members.push(userId);
        await chat.save();
      }

      const fullChat = await Chat.findById(chat._id)
        .populate("creator", "username email")
        .populate("members", "username email");

      return res.status(200).json({
        success: true,
        message: alreadyMember ? "Already a member" : "User added to chat",
        chat: fullChat,
      });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error?.message || "Error occured" });
    }
  }

  static async leaveChat(req: Request, res: Response, _next: NextFunction) {
    try {
      const { chatId, userId } = req.body;
      if (!chatId || !userId) {
        return res
          .status(400)
          .json({ success: false, message: "chatId and userId are required" });
      }

      const chat = await Chat.findById(chatId);
      if (!chat) {
        return res.status(404).json({ success: false, message: "Chat not found" });
      }

      if (String(chat.creator) === String(userId)) {
        return res.status(403).json({
          success: false,
          message: "Admin can't leave the group. Delete it instead.",
        });
      }

      chat.members = chat.members.filter((memberId) => String(memberId) !== String(userId));
      await chat.save();

      return res.status(200).json({
        success: true,
        message: "User left the chat",
        chat,
      });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error?.message || "Error occured" });
    }
  }

  static async deleteChat(req: Request, res: Response, _next: NextFunction) {
    try {
      const { chatId, userId } = req.body;
      if (!chatId || !userId) {
        return res
          .status(400)
          .json({ success: false, message: "chatId and userId are required" });
      }

      const chat = await Chat.findById(chatId);
      if (!chat) {
        return res.status(404).json({ success: false, message: "Chat not found" });
      }

      if (String(chat.creator) !== String(userId)) {
        return res.status(403).json({
          success: false,
          message: "Only admin can delete group chat",
        });
      }

      await Chat.deleteOne({ _id: chatId });

      return res.status(200).json({
        success: true,
        message: "Chat deleted successfully",
      });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error?.message || "Error occured" });
    }
  }
}

export default ChatController;
