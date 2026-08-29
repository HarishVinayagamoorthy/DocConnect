const express = require('express');
const router = express.Router();
const {
  getPosts,
  getPostById,
  createPost,
  likePost,
} = require('../controllers/postController');
const { firebaseAuthVerify } = require('../middleware/firebaseAuthVerify');

router.use(firebaseAuthVerify);

router.get('/', getPosts);
router.get('/:id', getPostById);
router.post('/', createPost);
router.post('/:id/like', likePost);

module.exports = router;
