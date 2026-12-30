const router = require('express').Router();
const Event = require('../models/Event');
const SeatHold = require('../models/SeatHold');
const Booking = require('../models/Booking');
const { auth, allow } = require('../middleware/auth');
const { emitSeatUpdate } = require('../socket');

router.get('/', async (req, res, next) => {
  try {
    const q = {};
    if (req.query.search) q.$or = ['title', 'description', 'venue'].map(k => ({ [k]: new RegExp(req.query.search, 'i') }));
    if (req.query.category && req.query.category !== 'All') q.category = req.query.category;
    q.status = 'published';
    const events = await Event.find(q).sort({ startsAt: 1 }).lean();
    const now = new Date();
    const ids = events.map(e => e._id);
    const holds = await SeatHold.find({ event: { $in: ids }, expiresAt: { $gt: now } }).lean();
    res.json(events.map(e => ({ ...e, heldSeats: holds.filter(h => String(h.event) === String(e._id)).flatMap(h => h.seatNumbers) })));
  } catch (e) { next(e); }
});
router.get('/:id', async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    event.views += 1; await event.save();
    const holds = await SeatHold.find({ event: event.id, expiresAt: { $gt: new Date() } });
    res.json({ ...event.toObject(), heldSeats: holds.flatMap(h => h.seatNumbers) });
  } catch (e) { next(e); }
});
router.post('/', auth, allow('organizer'), async (req, res, next) => {
  try {
    const { title, venue, startsAt, seats } = req.body;
    if (!title || !venue || !startsAt || !Number.isInteger(Number(seats)) || Number(seats) < 1 || Number(seats) > 500) return res.status(400).json({ message: 'Title, venue, date and 1–500 seats are required' });
    const event = await Event.create({ ...req.body, seats: Number(seats), organizer: req.user.id });
    res.status(201).json(event);
  } catch (e) { next(e); }
});
router.put('/:id', auth, allow('organizer'), async (req, res, next) => {
  try {
    const event = await Event.findOneAndUpdate({ _id: req.params.id, organizer: req.user.id }, req.body, { new: true, runValidators: true });
    if (!event) return res.status(404).json({ message: 'Event not found or not yours' });
    res.json(event);
  } catch (e) { next(e); }
});
router.delete('/:id', auth, allow('organizer'), async (req, res, next) => {
  try {
    const event = await Event.findOneAndUpdate({ _id: req.params.id, organizer: req.user.id }, { status: 'cancelled' }, { new: true });
    if (!event) return res.status(404).json({ message: 'Event not found or not yours' });
    res.json({ message: 'Event cancelled' });
  } catch (e) { next(e); }
});
router.post('/:id/hold', auth, allow('attendee'), async (req, res, next) => {
  const session = await require('mongoose').startSession();
  try {
    const seats = [...new Set((req.body.seatNumbers || []).map(String))];
    if (!seats.length || seats.length > 8) return res.status(400).json({ message: 'Select 1–8 seats' });
    let result;
    await session.withTransaction(async () => {
      const event = await Event.findById(req.params.id).session(session);
      if (!event || event.status !== 'published') throw Object.assign(new Error('Event unavailable'), { status: 404 });
      const valid = new Set(Array.from({ length: event.seats }, (_, i) => `A${i + 1}`));
      if (seats.some(s => !valid.has(s))) throw Object.assign(new Error('Invalid seat selection'), { status: 400 });
      const now = new Date();
      await SeatHold.deleteMany({ user: req.user.id, event: event.id }, { session });
      const active = await SeatHold.find({ event: event.id, expiresAt: { $gt: now } }).session(session);
      const held = active.flatMap(h => h.seatNumbers);
      if (seats.some(s => event.bookedSeats.includes(s) || held.includes(s))) throw Object.assign(new Error('One or more seats are no longer available'), { status: 409 });
      const hold = await SeatHold.create([{ event: event.id, user: req.user.id, seatNumbers: seats, expiresAt: new Date(Date.now() + 120000) }], { session });
      result = hold[0];
    });
    emitSeatUpdate(req.params.id, { type: 'held', seatNumbers: result.seatNumbers });
    res.status(201).json({ hold: result, expiresInSeconds: 120 });
  } catch (e) { next(e); } finally { await session.endSession(); }
});
module.exports = router;
