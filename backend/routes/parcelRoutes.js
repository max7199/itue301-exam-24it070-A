const express = require('express');
const Parcel = require('../models/Parcel');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');

const router = express.Router();

const NEXT_STATUS = {
  booked: 'in-transit',
  'in-transit': 'out-for-delivery',
  'out-for-delivery': 'delivered',
};

// POST /api/v1/parcels
router.post('/', authGuard, authorize('customer'), validateParcel, async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;
    const numericWeight = Number(weightKg);
    const charge = Math.round(
      (50 + 20 * numericWeight) * (serviceType === 'express' ? 1.5 : 1)
    );
    const trackingId = `SP-${Date.now().toString().slice(-6)}`;

    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user.id,
      originHubId,
      destinationCity: destinationCity.trim(),
      weightKg: numericWeight,
      serviceType,
      charge,
      status: 'booked',
    });

    res.status(201).json({ success: true, parcel });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/parcels/my
router.get('/my', authGuard, authorize('customer'), async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, parcels });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/parcels/:id/cancel
router.patch('/:id/cancel', authGuard, async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({ success: false, message: 'Parcel not found.' });
    }

    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Forbidden: not parcel owner.' });
    }

    parcel.status = 'cancelled';
    await parcel.save();

    res.status(200).json({ success: true, parcel });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/parcels/:id/status
router.patch('/:id/status', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({ success: false, message: 'Parcel not found.' });
    }

    const nextStatus = NEXT_STATUS[parcel.status];
    if (!nextStatus) {
      return res.status(400).json({
        success: false,
        message: `Cannot advance parcel from '${parcel.status}' status.`,
      });
    }

    parcel.status = nextStatus;
    await parcel.save();

    res.status(200).json({ success: true, parcel });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
