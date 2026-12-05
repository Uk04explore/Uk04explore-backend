const express = require('express');
const crudFactory = require('../utils/crudFactory');
const TourPackage = require('../models/TourPackage');
const { optionalStaff, protectStaff, requirePermission } = require('../middleware/auth');

const router = express.Router();
const ctrl = crudFactory(TourPackage);

router.get('/', optionalStaff, ctrl.getAll);
router.get('/:id', optionalStaff, ctrl.getOne);
router.post('/', protectStaff, requirePermission('tourPackages'), ctrl.createOne);
router.patch('/:id', protectStaff, requirePermission('tourPackages'), ctrl.updateOne);
router.delete('/:id', protectStaff, requirePermission('tourPackages'), ctrl.deleteOne);

module.exports = router;
