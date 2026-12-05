const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protectStaff } = require('../middleware/auth');
const ctrl = require('../controllers/staffAuthController');

const router = express.Router();

router.post('/login', [body('email').isEmail(), body('password').notEmpty()], validate, ctrl.login);
router.post('/refresh', ctrl.refresh);
router.post('/logout', ctrl.logout);
router.get('/me', protectStaff, ctrl.me);

module.exports = router;
