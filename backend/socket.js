const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const Tracker = require('./models/Tracker');

let ioInstance = null;

const initializeSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: ['http://localhost:5173', 'http://localhost:5174'],
      methods: ['GET', 'POST'],
      credentials: true
    }
  });

  ioInstance = io;

  // Socket authentication middleware
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) {
        // Allow guest (read-only) connections for public tracking
        socket.user = { id: `guest:${socket.id}`, role: 'guest' };
        return next();
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = decoded; // expected to include id and role
      next();
    } catch (err) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.user.id} (${socket.user.role})`);

    // Join route room for receiving updates
    socket.on('join:route', (routeId) => {
      socket.join(`route:${routeId}`);
      console.log(`User ${socket.user.id} joined route room: ${routeId}`);
    });

    // Leave route room
    socket.on('leave:route', (routeId) => {
      socket.leave(`route:${routeId}`);
      console.log(`User ${socket.user.id} left route room: ${routeId}`);
    });

    // Driver location updates
    socket.on('driver:location', async (data) => {
      try {
        if (socket.user.role !== 'driver') {
          return socket.emit('error', 'Only drivers can share location');
        }

        const { trackerId, location } = data;

        // Update tracker in database
        const tracker = await Tracker.findByIdAndUpdate(
          trackerId,
          {
            currentLocation: location,
            lastUpdate: new Date(),
            speed: location.speed || 0
          },
          { new: true }
        ).populate('routeId');

        if (tracker) {
          // Broadcast to all users in the route room
          socket.to(`route:${tracker.routeId._id}`).emit('location:update', {
            trackerId: tracker._id,
            location: location,
            speed: location.speed || 0,
            timestamp: new Date().toISOString()
          });

          console.log(`Location update from driver ${socket.user.id} for route ${tracker.routeId._id}`);
        }
      } catch (error) {
        console.error('Error handling driver location:', error);
        socket.emit('error', 'Failed to update location');
      }
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.user.id}`);
    });
  });

  return io;
};

const getIO = () => ioInstance;

module.exports = { initializeSocket, getIO };