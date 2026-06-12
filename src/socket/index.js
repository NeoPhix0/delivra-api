/**
 * Socket.io Instance Export
 * Exports the initialized Socket.io instance for use in other modules
 */

const { getIO } = require('./socketManager');

module.exports = {
  getIO,
};
