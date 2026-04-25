const socketIo = require('socket.io');
let io;

module.exports = {
  init: (server) => {
    io = socketIo(server, { cors: { origin: "http://localhost:5173", methods: ["GET", "POST", "PUT", "DELETE"] } });

    io.on('connection', (socket) => {
      // User specific room
      socket.on('join_user_room', (userId) => { socket.join(userId); });

      // Admin room
      socket.on('join_admin_room', () => { socket.join('admin_room'); });
    });
    return io;
  },
  getIo: () => {
    if (!io) {
        console.warn('Socket.io not initialized, defaulting to none');
        return { to: () => ({ emit: () => {} }) }; // simple mock
    }
    return io;
  }
};
