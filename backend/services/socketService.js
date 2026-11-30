const { Server } = require("socket.io");

function initializeSocket(server) {
  const io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || "http://localhost:5173",
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    console.log("Socket connected:", socket.id);

    socket.on("join", (userId) => {
      socket.join(`user_${userId}`);
    });

    socket.on("private_message", (data) => {
      const { receiverId, message } = data;

      if (!receiverId || !message) return;

      io.to(`user_${receiverId}`).emit("new_message", {
        senderId: socket.data.userId,
        message,
      });
    });

    socket.on("disconnect", () => {
      console.log("Socket disconnected:", socket.id);
    });
  });

  return io;
}

module.exports = initializeSocket;