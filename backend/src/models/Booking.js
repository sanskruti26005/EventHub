const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  attendee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  seatNumbers: [{ type: String, required: true }],
  amount: { type: Number, required: true },
  status: { type: String, enum: ['confirmed', 'cancelled'], default: 'confirmed' },
  qrToken: { type: String, required: true },
  checkedInAt: { type: Date, default: null }
}, { timestamps: true });
module.exports = mongoose.model('Booking', schema);
