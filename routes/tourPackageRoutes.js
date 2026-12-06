const express = require('express');
const crudFactory = require('../utils/crudFactory');
const TourPackage = require('../models/TourPackage');
const { optionalStaff, protectStaff, requirePermission } = require('../middleware/auth');

const { notifyNewTrip } = require('../utils/notify');

const router = express.Router();
const ctrl = crudFactory(TourPackage, {
  // Every newly published trip plan becomes a notification (in-app now, push once Firebase is on).
  onCreate: (item, req) => notifyNewTrip(item, 'TourPackage', req.staff?._id),
});

router.get('/', optionalStaff, ctrl.getAll);
router.get('/:id', optionalStaff, ctrl.getOne);
router.post('/', protectStaff, requirePermission('tourPackages'), ctrl.createOne);
router.patch('/:id', protectStaff, requirePermission('tourPackages'), ctrl.updateOne);
router.delete('/:id', protectStaff, requirePermission('tourPackages'), ctrl.deleteOne);

module.exports = router;
