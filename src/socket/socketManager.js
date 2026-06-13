/**
 * Socket.io Manager
 * Initializes Socket.io server with authentication and event handlers
 */

const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const config = require('../config');
const { prisma } = require('../config/prisma');

let io = null;

/**
 * Initialize Socket.io on the HTTP server
 * @param {http.Server} server - The HTTP server instance
 * @returns {Server} The Socket.io server instance
 */
function initializeSocketManager(server) {
  io = new Server(server, {
    cors: {
      origin: '*', // Same as Express CORS config
      credentials: true,
    },
  });

  // Authentication middleware for Socket.io
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;

    if (!token) {
      return next(new Error('Authentication token missing'));
    }

    try {
      // Verify JWT using the same secret as authMiddleware.js
      const decoded = jwt.verify(token, config.jwtSecret);
      socket.user = decoded; // Attach decoded user payload to socket
      next();
    } catch (error) {
      if (error.name === 'JsonWebTokenError') {
        return next(new Error('Invalid authentication token'));
      }
      if (error.name === 'TokenExpiredError') {
        return next(new Error('Authentication token expired'));
      }
      return next(new Error('Authentication failed'));
    }
  });

  // Handle connection
  io.on('connection', (socket) => {
    const userId = socket.user?.id;
    const role = socket.user?.role;
    console.log(`🔌 Socket connected: userId=${userId}, role=${role}, socketId=${socket.id}`);

    // Handle user:join - client joins their personal notification room
    socket.on('user:join', (userId) => {
      const roomName = `user:${userId}`;
      socket.join(roomName);
      console.log(`🔔 Socket ${socket.id} joined user room ${roomName}`);
    });

    // Handle delivery:join - client joins a delivery room
    socket.on('delivery:join', (data) => {
      const { deliveryId } = data;

      if (!deliveryId) {
        socket.emit('error', { message: 'deliveryId is required' });
        return;
      }

      const roomName = `delivery:${deliveryId}`;
      socket.join(roomName);
      console.log(`📦 Socket ${socket.id} joined room ${roomName}`);
      socket.emit('delivery:joined', { deliveryId, roomName });
    });

    // Handle delivery:leave - client leaves a delivery room
    socket.on('delivery:leave', (data) => {
      const { deliveryId } = data;

      if (!deliveryId) {
        socket.emit('error', { message: 'deliveryId is required' });
        return;
      }

      const roomName = `delivery:${deliveryId}`;
      socket.leave(roomName);
      console.log(`📦 Socket ${socket.id} left room ${roomName}`);
    });

    // Handle driver:location_update - driver emits their current position
    socket.on('driver:location_update', (data) => {
      const { deliveryId, lat, lng, heading } = data;

      // Validate payload fields
      if (!deliveryId || typeof lat !== 'number' || typeof lng !== 'number') {
        socket.emit('error', { message: 'Invalid payload: deliveryId, lat, and lng are required' });
        return;
      }

      const roomName = `delivery:${deliveryId}`;
      const payload = {
        lat,
        lng,
        heading: heading || null,
        timestamp: new Date().toISOString(),
      };

      // Persist driver location to database (non-blocking)
      try {
        prisma.driverProfile.update({
          where: { userId: socket.user.id },
          data: {
            currentLat: lat,
            currentLng: lng,
          },
        }).catch((error) => {
          console.error(`❌ Failed to update driver location in DB:`, error);
        });
      } catch (error) {
        console.error(`❌ Error updating driver location in DB:`, error);
      }

      // Broadcast to the delivery room (always executes regardless of DB write)
      io.to(roomName).emit('delivery:location', payload);
      console.log(`📍 Location update broadcast to room ${roomName}: lat=${lat}, lng=${lng}`);
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log(`🔌 Socket disconnected: userId=${userId}, socketId=${socket.id}`);
    });
  });

  return io;
}

/**
 * Get the Socket.io instance
 * @returns {Server|null} The Socket.io server instance or null if not initialized
 */
function getIO() {
  return io;
}

/**
 * Emit a notification to a specific user's room
 * @param {import('socket.io').Server} io - Socket.io server instance
 * @param {number} userId - The user ID to notify
 * @param {object} notification - The notification object to emit
 */
function emitNotificationToUser(io, userId, notification) {
  io.to(`user:${userId}`).emit('notification:new', notification);
}

module.exports = {
  initializeSocketManager,
  getIO,
  emitNotificationToUser,
};
