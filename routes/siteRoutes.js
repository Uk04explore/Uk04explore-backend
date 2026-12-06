const express = require('express');
const { optionalStaff, protectStaff, requirePermission } = require('../middleware/auth');
const ctrl = require('../controllers/siteController');

const router = express.Router();

router.get('/', optionalStaff, ctrl.getSite);
router.get('/status', protectStaff, ctrl.getStatus);
router.put('/', protectStaff, requirePermission('content'), ctrl.updateSite);

module.exports = router;
