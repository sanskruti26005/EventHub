const mongoose = require('mongoose');
const eventSchema = new mongoose.Schema({
  organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  category: { type: String, default: 'Technology' },
  venue: { type: String, required: true },
  startsAt: { type: Date, required: true },
  price: { type: Number, min: 0, default: 0 },
  seats: { type: Number, min: 1, max: 500, required: true },
  bookedSeats: { type: [String], default: [] },
  status: { type: String, enum: ['published', 'cancelled'], default: 'published' },
  views: { type: Number, default: 0 }
}, { timestamps: true });
module.exports = mongoose.model('Event', eventSchema);
