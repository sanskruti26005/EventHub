
const router = require('express').Router();
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const QRCode = require('qrcode');

const Booking = require('../models/Booking');
const Event = require('../models/Event');
const SeatHold = require('../models/SeatHold');

const { auth, allow } = require('../middleware/auth');
const { emitSeatUpdate } = require('../socket');

// Confirm booking and generate signed QR ticket
router.post('/confirm', auth, allow('attendee'), async (req, res, next) => {
  const session = await mongoose.startSession();

  try {
    let booking;

    await session.withTransaction(async () => {
      const hold = await SeatHold.findOne({
        _id: req.body.holdId,
        user: req.user.id,
        expiresAt: { $gt: new Date() }
      }).session(session);

      if (!hold) {
        throw Object.assign(
          new Error('Seat hold expired. Select seats again.'),
          { status: 409 }
        );
      }

      const event = await Event.findById(hold.event).session(session);

      if (
        !event ||
        hold.seatNumbers.some(seat => event.bookedSeats.includes(seat))
      ) {
        throw Object.assign(
          new Error('Seat is no longer available'),
          { status: 409 }
        );
      }

      event.bookedSeats.push(...hold.seatNumbers);
      await event.save({ session });

      const token = jwt.sign(
        {
          eventId: event.id,
          userId: req.user.id,
          seats: hold.seatNumbers,
          nonce: require('crypto').randomUUID()
        },
        process.env.QR_SECRET,
        { expiresIn: '180d' }
      );

      const docs = await Booking.create(
        [{
          event: event.id,
          attendee: req.user.id,
          seatNumbers: hold.seatNumbers,
          amount: event.price * hold.seatNumbers.length,
          qrToken: token
        }],
        { session }
      );

      booking = docs[0];

      await SeatHold.deleteOne(
        { _id: hold.id },
        { session }
      );
    });

    const qrDataUrl = await QRCode.toDataURL(booking.qrToken);

    emitSeatUpdate(String(booking.event), {
      type: 'booked',
      seatNumbers: booking.seatNumbers
    });

    res.status(201).json({
      booking,
      qrDataUrl,
      payment: 'mock-paid'
    });

  } catch (e) {
    next(e);
  } finally {
    await session.endSession();
  }
});

// Get logged-in attendee's bookings
router.get('/mine', auth, allow('attendee'), async (req, res, next) => {
  try {
    const bookings = await Booking.find({
      attendee: req.user.id
    })
      .populate('event')
      .sort({ createdAt: -1 });

    res.json(bookings);

  } catch (e) {
    next(e);
  }
});

// Cancel booking and simulate refund
router.post('/:id/cancel', auth, allow('attendee'), async (req, res, next) => {
  const session = await mongoose.startSession();

  try {
    let updated;

    await session.withTransaction(async () => {
      const booking = await Booking.findOne({
        _id: req.params.id,
        attendee: req.user.id,
        status: 'confirmed'
      }).session(session);

      if (!booking) {
        throw Object.assign(
          new Error('Booking not found'),
          { status: 404 }
        );
      }

      // Prevent cancellation of tickets already checked in
      if (booking.checkedInAt) {
        throw Object.assign(
          new Error('Checked-in tickets cannot be cancelled'),
          { status: 409 }
        );
      }

      const event = await Event.findById(booking.event).session(session);

      if (!event) {
        throw Object.assign(
          new Error('Event not found'),
          { status: 404 }
        );
      }

      // Release the cancelled booking's seats
      event.bookedSeats = event.bookedSeats.filter(
        seat => !booking.seatNumbers.includes(seat)
      );

      await event.save({ session });

      booking.status = 'cancelled';
      await booking.save({ session });

      updated = booking;
    });

    emitSeatUpdate(String(updated.event), {
      type: 'released',
      seatNumbers: updated.seatNumbers
    });

    res.json({
      booking: updated,
      refund: 'simulated'
    });

  } catch (e) {
    next(e);
  } finally {
    await session.endSession();
  }
});

module.exports = router;
