const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protectUser, protectStaff, requirePermission } = require('../middleware/auth');
const ctrl = require('../controllers/bookingController');

const router = express.Router();

router.post(
  '/',
  protectUser,
  [
    body('bookingType').isIn(['DailyService', 'PrivateCab', 'TourPackage', 'ReligiousTour', 'Hotel']),
    body('travelDate').isISO8601().withMessage('Valid travel date is required'),
    body('contactPhone').optional().isLength({ min: 10 }),
  ],
  validate,
  ctrl.create
);

router.get('/mine', protectUser, ctrl.getMine);
router.get('/mine/:id', protectUser, ctrl.getOneMine);
router.patch('/mine/:id/cancel', protectUser, ctrl.cancelMine);

router.get('/', protectStaff, requirePermission('bookings'), ctrl.getAll);
router.patch('/:id/status', protectStaff, requirePermission('bookings'), ctrl.updateStatus);

module.exports = router;
