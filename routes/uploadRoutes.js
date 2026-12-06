const express = require('express');
const { protectStaff } = require('../middleware/auth');
const { upload } = require('../middleware/upload');
const ctrl = require('../controllers/uploadController');

const router = express.Router();

router.post('/image', protectStaff, upload.single('image'), ctrl.uploadImage);
router.post('/images', protectStaff, upload.array('images', 20), ctrl.uploadImages);

module.exports = router;
