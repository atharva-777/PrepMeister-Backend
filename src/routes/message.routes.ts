import MessageController from "../controllers/message_controller";
import { Router } from "express";

const messageRouter = Router();

messageRouter.route('/sendMessage')
    .post(MessageController.sendMessage);
messageRouter.route('/getMessages/:chatId')
    .get(MessageController.getMessages);

export default messageRouter;
