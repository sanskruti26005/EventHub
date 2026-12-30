const { Server } = require('socket.io');
let io;
function attachSocket(server) {
  io = new Server(server, { cors: { origin: process.env.CLIENT_URL?.split(',') || true } });
  io.on('connection', socket => {
    socket.on('event:join', eventId => {
      if (typeof eventId === 'string' && /^[a-f\\d]{24}$/i.test(eventId)) socket.join(`event:${eventId}`);
    });
    socket.on('event:leave', eventId => socket.leave(`event:${eventId}`));
  });
  return io;
}
function emitSeatUpdate(eventId, payload) {
  if (io) io.to(`event:${eventId}`).emit('seats:updated', payload);
}
module.exports = { attachSocket, emitSeatUpdate };
