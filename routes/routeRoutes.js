const express = require('express');
const crudFactory = require('../utils/crudFactory');
const Route = require('../models/Route');
const { optionalStaff, protectStaff, requirePermission } = require('../middleware/auth');

const router = express.Router();
const ctrl = crudFactory(Route, { populate: 'vehicle' });

router.get('/', optionalStaff, ctrl.getAll);
router.get('/:id', optionalStaff, ctrl.getOne);
router.post('/', protectStaff, requirePermission('routes'), ctrl.createOne);
router.patch('/:id', protectStaff, requirePermission('routes'), ctrl.updateOne);
router.delete('/:id', protectStaff, requirePermission('routes'), ctrl.deleteOne);

module.exports = router;
