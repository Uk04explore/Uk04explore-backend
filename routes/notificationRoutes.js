const express = require('express');
const rateLimit = require('express-rate-limit');
const { optionalStaff, optionalUser, protectStaff, requirePermission } = require('../middleware/auth');
const ctrl = require('../controllers/notificationController');

const router = express.Router();
const deviceLimiter = rateLimit({ windowMs: 60 * 60 * 1000, max: 30 });

router.get('/', optionalStaff, ctrl.list);
router.post('/devices', deviceLimiter, optionalUser, ctrl.registerDevice);
router.get('/devices/stats', protectStaff, requirePermission('notifications'), ctrl.deviceStats);
router.post('/', protectStaff, requirePermission('notifications'), ctrl.create);
router.patch('/:id', protectStaff, requirePermission('notifications'), ctrl.update);
router.post('/:id/resend', protectStaff, requirePermission('notifications'), ctrl.resend);
router.delete('/:id', protectStaff, requirePermission('notifications'), ctrl.remove);

module.exports = router;
