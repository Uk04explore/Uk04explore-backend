const express = require('express');
const crudFactory = require('../utils/crudFactory');
const ReligiousTour = require('../models/ReligiousTour');
const { optionalStaff, protectStaff, requirePermission } = require('../middleware/auth');

const { notifyNewTrip } = require('../utils/notify');

const router = express.Router();
const ctrl = crudFactory(ReligiousTour, {
  // Every newly published trip plan becomes a notification (in-app now, push once Firebase is on).
  onCreate: (item, req) => notifyNewTrip(item, 'ReligiousTour', req.staff?._id),
});

router.get('/', optionalStaff, ctrl.getAll);
router.get('/:id', optionalStaff, ctrl.getOne);
router.post('/', protectStaff, requirePermission('religiousTours'), ctrl.createOne);
router.patch('/:id', protectStaff, requirePermission('religiousTours'), ctrl.updateOne);
router.delete('/:id', protectStaff, requirePermission('religiousTours'), ctrl.deleteOne);

module.exports = router;
