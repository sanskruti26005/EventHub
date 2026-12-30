const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  seatNumbers: [{ type: String, required: true }],
  expiresAt: { type: Date, required: true, index: { expires: 0 } }
}, { timestamps: true });
schema.index({ event: 1, seatNumbers: 1 });
module.exports = mongoose.model('SeatHold', schema);
