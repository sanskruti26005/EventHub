const router = require('express').Router();
const jwt = require('jsonwebtoken');
const Event = require('../models/Event');
const Booking = require('../models/Booking');
const Announcement = require('../models/Announcement');
const { auth, allow } = require('../middleware/auth');
router.use(auth, allow('organizer'));

router.get('/dashboard', async (req, res, next) => {
  try {
    const events = await Event.find({ organizer: req.user.id }).lean();
    const ids = events.map(e => e._id);
    const bookings = await Booking.find({ event: { $in: ids }, status: 'confirmed' }).lean();
    res.json({ events: events.length, bookings: bookings.length, revenue: bookings.reduce((s,b) => s + b.amount, 0), soldSeats: bookings.reduce((s,b) => s + b.seatNumbers.length, 0), eventList: events });
  } catch (e) { next(e); }
});
router.get('/events/:id/attendees', async (req, res, next) => {
  try {
    const event = await Event.findOne({ _id: req.params.id, organizer: req.user.id });
    if (!event) return res.status(404).json({ message: 'Event not found' });
    const rows = await Booking.find({ event: event.id }).populate('attendee', 'name email').lean();
    res.json(rows);
  } catch (e) { next(e); }
});
router.post('/events/:id/announcements', async (req, res, next) => {
  try {
    const event = await Event.findOne({ _id: req.params.id, organizer: req.user.id });
    if (!event) return res.status(404).json({ message: 'Event not found' });
    if (!req.body.message?.trim()) return res.status(400).json({ message: 'Message is required' });
    res.status(201).json(await Announcement.create({ event: event.id, organizer: req.user.id, message: req.body.message.trim() }));
  } catch (e) { next(e); }
});
router.post('/check-in', async (req, res, next) => {
  try {
    const decoded = jwt.verify(req.body.token || '', process.env.QR_SECRET);
    const event = await Event.findOne({ _id: decoded.eventId, organizer: req.user.id });
    if (!event) return res.status(403).json({ message: 'This ticket is not for your event' });
    const booking = await Booking.findOne({ event: event.id, attendee: decoded.userId, qrToken: req.body.token, status: 'confirmed' });
    if (!booking) return res.status(404).json({ message: 'Valid booking not found' });
    if (booking.checkedInAt) return res.status(409).json({ message: 'Ticket already checked in' });
    booking.checkedInAt = new Date(); await booking.save();
    res.json({ message: 'Check-in successful', attendee: decoded.userId, seats: booking.seatNumbers });
  } catch (e) { if (e.name === 'JsonWebTokenError' || e.name === 'TokenExpiredError') e.status = 400; next(e); }
});
router.get('/events/:id/export.csv', async (req, res, next) => {
  try {
    const event = await Event.findOne({ _id: req.params.id, organizer: req.user.id });
    if (!event) return res.status(404).json({ message: 'Event not found' });
    const rows = await Booking.find({ event: event.id }).populate('attendee', 'name email').lean();
    const csvCell = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const lines = ['Name,Email,Seats,Amount,Status,Checked In', ...rows.map(b => [b.attendee?.name,b.attendee?.email,b.seatNumbers.join(' '),b.amount,b.status,b.checkedInAt ? 'Yes' : 'No'].map(csvCell).join(','))];
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="event-${event.id}-attendees.csv"`);
    res.send(lines.join('\\n'));
  } catch (e) { next(e); }
});
module.exports = router;
