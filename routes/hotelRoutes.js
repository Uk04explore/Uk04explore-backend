const express = require('express');
const crudFactory = require('../utils/crudFactory');
const Hotel = require('../models/Hotel');
const { optionalStaff, protectStaff, requirePermission } = require('../middleware/auth');

const router = express.Router();
const ctrl = crudFactory(Hotel);

router.get('/', optionalStaff, ctrl.getAll);
router.get('/:id', optionalStaff, ctrl.getOne);
router.post('/', protectStaff, requirePermission('hotels'), ctrl.createOne);
router.patch('/:id', protectStaff, requirePermission('hotels'), ctrl.updateOne);
router.delete('/:id', protectStaff, requirePermission('hotels'), ctrl.deleteOne);

module.exports = router;
