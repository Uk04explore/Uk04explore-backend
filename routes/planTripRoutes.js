const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protectUser, protectStaff, requirePermission, optionalUser } = require('../middleware/auth');
const ctrl = require('../controllers/planTripController');

const router = express.Router();

// plan-trip can be submitted by guests too, but we tag it to the user if they're logged in
router.post(
  '/',
  optionalUser,
  [body('name').trim().notEmpty(), body('phone').trim().isLength({ min: 10 })],
  validate,
  ctrl.create
);

router.get('/mine', protectUser, ctrl.getMine);
router.get('/', protectStaff, requirePermission('bookings'), ctrl.getAll);
router.patch('/:id', protectStaff, requirePermission('bookings'), ctrl.update);

module.exports = router;
