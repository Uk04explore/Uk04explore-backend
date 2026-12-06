const express = require('express');
const { optionalStaff, protectStaff, requirePermission } = require('../middleware/auth');
const ctrl = require('../controllers/galleryController');

const router = express.Router();

router.get('/', optionalStaff, ctrl.list);
router.post('/', protectStaff, requirePermission('gallery'), ctrl.create);
router.post('/bulk', protectStaff, requirePermission('gallery'), ctrl.bulkCreate);
router.patch('/reorder', protectStaff, requirePermission('gallery'), ctrl.reorder);
router.patch('/:id', protectStaff, requirePermission('gallery'), ctrl.update);
router.delete('/:id', protectStaff, requirePermission('gallery'), ctrl.remove);

module.exports = router;
