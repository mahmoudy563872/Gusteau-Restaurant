const Reservation = require('../models/Reservation');

const RESERVATION_STATUSES = ['pending', 'confirmed', 'cancelled'];

const isOwnerOrAdmin = (reservation, user) => {
  const reservationUserId = String(reservation.user?._id || reservation.user);
  return user.role === 'admin' || reservationUserId === String(user._id);
};

const createReservation = async (req, res, next) => {
  try {
    const { name, email, phone, date, time, guests, message } = req.body;

    if (!name || !phone || !date || !time || !guests) {
      res.status(400);
      throw new Error('Name, phone, date, time, and guests are required');
    }

    const reservation = await Reservation.create({
      user: req.user._id,
      name,
      email: email || req.user.email,
      phone,
      date,
      time,
      guests,
      message,
      status: 'pending'
    });

    res.status(201).json({
      message: 'Reservation created successfully',
      reservation
    });
  } catch (error) {
    next(error);
  }
};

const getMyReservations = async (req, res, next) => {
  try {
    const reservations = await Reservation.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ count: reservations.length, reservations });
  } catch (error) {
    next(error);
  }
};

const getReservations = async (req, res, next) => {
  try {
    const reservations = await Reservation.find()
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 });

    res.json({ count: reservations.length, reservations });
  } catch (error) {
    next(error);
  }
};

const getReservationById = async (req, res, next) => {
  try {
    const reservation = await Reservation.findById(req.params.id).populate('user', 'name email phone');

    if (!reservation) {
      res.status(404);
      throw new Error('Reservation not found');
    }

    if (!isOwnerOrAdmin(reservation, req.user)) {
      res.status(403);
      throw new Error('You cannot view this reservation');
    }

    res.json({ reservation });
  } catch (error) {
    next(error);
  }
};

const updateReservation = async (req, res, next) => {
  try {
    const reservation = await Reservation.findById(req.params.id);

    if (!reservation) {
      res.status(404);
      throw new Error('Reservation not found');
    }

    if (!isOwnerOrAdmin(reservation, req.user)) {
      res.status(403);
      throw new Error('You cannot update this reservation');
    }

    const fields = ['name', 'email', 'phone', 'date', 'time', 'guests', 'message'];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) reservation[field] = req.body[field];
    });

    if (req.body.status !== undefined) {
      if (req.user.role !== 'admin') {
        res.status(403);
        throw new Error('Only admins can update reservation status');
      }

      if (!RESERVATION_STATUSES.includes(req.body.status)) {
        res.status(400);
        throw new Error('Invalid reservation status');
      }

      reservation.status = req.body.status;
    }

    const updatedReservation = await reservation.save();
    res.json({ message: 'Reservation updated successfully', reservation: updatedReservation });
  } catch (error) {
    next(error);
  }
};

const deleteReservation = async (req, res, next) => {
  try {
    const reservation = await Reservation.findById(req.params.id);

    if (!reservation) {
      res.status(404);
      throw new Error('Reservation not found');
    }

    if (!isOwnerOrAdmin(reservation, req.user)) {
      res.status(403);
      throw new Error('You cannot delete this reservation');
    }

    await reservation.deleteOne();
    res.json({ message: 'Reservation deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReservation,
  getMyReservations,
  getReservations,
  getReservationById,
  updateReservation,
  deleteReservation
};
