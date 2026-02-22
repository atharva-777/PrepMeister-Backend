import { Request, Response, NextFunction } from "express";
import Chat from "../models/chatModel";
import Message from "../models/messageModel";

class MessageController {
  static async sendMessage(req: Request, res: Response, _next: NextFunction) {
    try {
      const { content, chatId, userId } = req.body;
      if (!content || !chatId || !userId) {
        return res
          .status(400)
          .json({ success: false, message: "content, chatId and userId are required" });
      }

      const chat = await Chat.findById(chatId);
      if (!chat) {
        return res.status(404).json({ success: false, message: "Chat not found" });
      }

      const isMember = chat.members.some((memberId) => String(memberId) === String(userId));
      if (!isMember) {
        return res.status(403).json({ success: false, message: "User is not a member of this chat" });
      }

      const message = await Message.create({
        chat: chatId,
        from: userId,
        type: "text",
        content,
        deleted: false,
      });

      await Chat.findByIdAndUpdate(chatId, {
        $push: {
          messages: {
            user: userId,
            text: content,
            timestamp: new Date(),
          },
        },
      });

      const savedMessage = await Message.findById(message._id).populate("from", "username email");
      return res.status(201).json({ success: true, message: savedMessage });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error?.message || "Error occured" });
    }
  }

  static async getMessages(req: Request, res: Response, _next: NextFunction) {
    try {
      const chatId = req.params.chatId || req.body.chatId;
      if (!chatId) {
        return res.status(400).json({ success: false, message: "chatId is required" });
      }

      const messages = await Message.find({ chat: chatId, deleted: false })
        .populate("from", "username email")
        .sort({ createTime: 1 });

      return res.status(200).json({ success: true, messages });
    } catch (error: any) {
      return res.status(500).json({ success: false, message: error?.message || "Error occured" });
    }
  }
}

export default MessageController;
