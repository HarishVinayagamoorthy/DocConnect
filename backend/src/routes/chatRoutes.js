const express = require('express');
const router = express.Router();
const {
  getConversations,
  getChatThread,
  sendMessage,
  markAsRead,
} = require('../controllers/chatController');
const { firebaseAuthVerify } = require('../middleware/firebaseAuthVerify');

router.use(firebaseAuthVerify);

router.get('/', getConversations);
router.get('/:userId', getChatThread);
router.post('/', sendMessage);
router.patch('/:userId/read', markAsRead);

module.exports = router;
