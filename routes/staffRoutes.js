const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protectStaff, requirePermission } = require('../middleware/auth');
const ctrl = require('../controllers/staffController');

const router = express.Router();
router.use(protectStaff, requirePermission('staff'));

router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getOne);
router.post(
  '/',
  [
    body('name').trim().notEmpty(),
    body('email').isEmail(),
    body('password').isLength({ min: 6 }),
  ],
  validate,
  ctrl.create
);
router.patch('/:id', ctrl.update);
router.delete('/:id', ctrl.remove);

module.exports = router;
