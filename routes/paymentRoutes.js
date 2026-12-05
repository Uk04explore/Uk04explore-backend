const express = require('express');
const { protectUser } = require('../middleware/auth');
const ctrl = require('../controllers/paymentController');

const router = express.Router();

router.post('/orders/:bookingId', protectUser, ctrl.createOrder);
router.post('/verify', protectUser, ctrl.verifyPayment);

module.exports = router;
