const express = require('express');
const { protectStaff, requirePermission } = require('../middleware/auth');
const ctrl = require('../controllers/dashboardController');

const router = express.Router();
router.use(protectStaff, requirePermission('dashboard'));

router.get('/summary', ctrl.summary);
router.get('/earnings-trend', ctrl.earningsTrend);

module.exports = router;
