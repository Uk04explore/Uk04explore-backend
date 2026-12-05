const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protectStaff, requirePermission } = require('../middleware/auth');
const ctrl = require('../controllers/contactController');

const router = express.Router();

router.post(
  '/',
  [
    body('name').trim().notEmpty(),
    body('email').isEmail(),
    body('message').trim().notEmpty().isLength({ max: 3000 }),
  ],
  validate,
  ctrl.create
);

router.get('/', protectStaff, requirePermission('messages'), ctrl.getAll);
router.patch('/:id', protectStaff, requirePermission('messages'), ctrl.markRead);
router.delete('/:id', protectStaff, requirePermission('messages'), ctrl.remove);

module.exports = router;
