const express = require('express');
const router = express.Router();
const {
  createUserProfile,
  getCurrentUser,
  getUsers,
  getUserById,
} = require('../controllers/userController');
const { firebaseAuthVerify } = require('../middleware/firebaseAuthVerify');

// Protected routes
router.use(firebaseAuthVerify);

router.post('/', createUserProfile);
router.get('/me', getCurrentUser);
router.get('/', getUsers);
router.get('/:id', getUserById);

module.exports = router;
