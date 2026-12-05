const express = require('express');
const crudFactory = require('../utils/crudFactory');
const Vehicle = require('../models/Vehicle');
const { optionalStaff, protectStaff, requirePermission } = require('../middleware/auth');

const router = express.Router();
const ctrl = crudFactory(Vehicle);

router.get('/', optionalStaff, ctrl.getAll);
router.get('/:id', optionalStaff, ctrl.getOne);
router.post('/', protectStaff, requirePermission('vehicles'), ctrl.createOne);
router.patch('/:id', protectStaff, requirePermission('vehicles'), ctrl.updateOne);
router.delete('/:id', protectStaff, requirePermission('vehicles'), ctrl.deleteOne);

module.exports = router;
