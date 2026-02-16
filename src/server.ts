import { app } from "./app";
import { createServer } from "http";
import { Server } from "socket.io";

const server = createServer(app);

// Socket.io configuration
const io = new Server(server, {
  pingTimeout: 60000,
  pingInterval: 5000,
  cors: {
    origin: process.env.SOCKET_IO_CORS_ORIGIN || process.env.CORS_ORIGIN || 'http://localhost:3000',
    methods: ["GET", "POST"],
    credentials: true,
  },
  transports: ["websocket", "polling"],
  allowEIO3: true,
});

// Socket.io event handlers
io.on("connection", (socket) => {
  console.log(`New client connected: ${socket.id}`);
  const transport = socket.conn.transport.name;
  console.log(`Initial transport: ${transport}`);

  // User setup
  socket.on("setup", (user) => {
    socket.join(user._id);
    socket.emit("connected");
    console.log(`User ${user._id} connected`);
  });

  // Join chat room
  socket.on("join chat", (room) => {
    socket.join(room);
    console.log(`User joined chat room: ${room}`);
  });

  // Typing indicators
  socket.on("typing", (room) => {
    socket.in(room).emit("typing");
  });

  socket.on("stop typing", (room) => {
    socket.in(room).emit("stop typing");
  });
  
  // Message handling
  socket.on("message", (newMessage) => {
    const chat = newMessage.chat;
    
    if (!chat.users) {
      console.error("chat.users is not defined");
      return;
    }
    
    chat.users.forEach((user: any) => {
      if (user._id === newMessage.sender._id) return;
      socket.in(user._id).emit("message received", newMessage);
    });
  });

  // Transport upgrade
  socket.conn.on("upgrade", () => {
    const upgradedTransport = socket.conn.transport.name;
    console.log(`Transport upgraded to: ${upgradedTransport}`);
  });

  // Room management
  socket.on("join room", (data) => {
    const { username, roomId } = data;
    socket.join(roomId);
    const __createdTime__ = Date.now();
    
    socket.to(roomId).emit("message", {
      message: `${username} joined the chat room ${roomId}`,
      username: username,
      __createdTime__,
    });
    
    console.log(`${username} joined room: ${roomId}`);
  });

  // Disconnect
  socket.on("disconnect", () => {
    console.log(`Client disconnected: ${socket.id}`);
  });
});

// Get port from environment variable (Render uses PORT)
const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// Start server
server.listen(PORT, () => {
  console.log(`🚀 Server running in ${NODE_ENV} mode`);
  console.log(`📡 Server listening on port ${PORT}`);
  console.log(`🔗 CORS Origin: ${process.env.CORS_ORIGIN || 'http://localhost:3000'}`);
  console.log(`⚡ Socket.io ready`);
  
  if (NODE_ENV === 'development') {
    console.log(`🌐 Local URL: http://localhost:${PORT}`);
  }
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, closing server gracefully...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received, closing server gracefully...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});