import { app } from "./app";
import { createServer } from "http";
import { Server } from "socket.io";

const server = createServer(app);

const io = new Server(server, {
  pingTimeout: 60000,
  pingInterval: 5000,
  cors: {
    origin:
      process.env.SOCKET_IO_CORS_ORIGIN ||
      process.env.CORS_ORIGIN ||
      "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true,
  },
  transports: ["websocket", "polling"],
  allowEIO3: true,
});

io.on("connection", (socket) => {
  console.log(`New client connected: ${socket.id}`);
  console.log(`Initial transport: ${socket.conn.transport.name}`);

  socket.on("setup", (user) => {
    const userId = user?._id || user?.id;
    if (!userId) return;

    socket.join(String(userId));
    socket.emit("connected");
    console.log(`User ${userId} connected`);
  });

  socket.on("join chat", (chatId) => {
    if (!chatId) return;
    socket.join(String(chatId));
    console.log(`User joined chat room: ${chatId}`);
  });

  socket.on("leave chat", (chatId) => {
    if (!chatId) return;
    socket.leave(String(chatId));
  });

  socket.on("typing", ({ chatId, userId }) => {
    if (!chatId) return;
    socket.to(String(chatId)).emit("typing", { chatId, userId });
  });

  socket.on("stop typing", ({ chatId, userId }) => {
    if (!chatId) return;
    socket.to(String(chatId)).emit("stop typing", { chatId, userId });
  });

  socket.on("new message", (newMessage) => {
    const chatId = newMessage?.chatId || newMessage?.chat?._id || newMessage?.chat;
    if (!chatId) return;
    socket.to(String(chatId)).emit("message received", newMessage);
  });

  socket.conn.on("upgrade", () => {
    console.log(`Transport upgraded to: ${socket.conn.transport.name}`);
  });

  socket.on("disconnect", () => {
    console.log(`Client disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || "development";

server.listen(PORT, () => {
  console.log(`Server running in ${NODE_ENV} mode`);
  console.log(`Server listening on port ${PORT}`);
  console.log(`CORS Origin: ${process.env.CORS_ORIGIN || "http://localhost:3000"}`);
  console.log("Socket.io ready");

  if (NODE_ENV === "development") {
    console.log(`Local URL: http://localhost:${PORT}`);
  }
});

process.on("SIGTERM", () => {
  console.log("SIGTERM received, closing server gracefully...");
  server.close(() => {
    console.log("Server closed");
    process.exit(0);
  });
});

process.on("SIGINT", () => {
  console.log("SIGINT received, closing server gracefully...");
  server.close(() => {
    console.log("Server closed");
    process.exit(0);
  });
});
