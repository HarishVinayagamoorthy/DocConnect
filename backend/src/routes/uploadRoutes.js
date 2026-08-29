const express = require('express');
const router = express.Router();
const { uploadImage } = require('../controllers/uploadController');
const { firebaseAuthVerify } = require('../middleware/firebaseAuthVerify');

router.use(firebaseAuthVerify);
router.post('/', uploadImage);

module.exports = router;
