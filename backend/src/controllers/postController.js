const Post = require('../models/Post');

// @desc    Get paginated posts feed
// @route   GET /api/v1/posts
// @access  Private
const getPosts = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit, 10) || 10;
    const page = parseInt(req.query.page, 10) || 1;
    const skip = (page - 1) * limit;

    const posts = await Post.find()
      .populate('authorId', 'fullName occupation profileImageUrl connectionsCount')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const total = await Post.countDocuments();

    res.status(200).json({
      success: true,
      data: posts,
      pagination: {
        page,
        limit,
        total,
        hasMore: skip + posts.length < total,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single post by ID
// @route   GET /api/v1/posts/:id
// @access  Private
const getPostById = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('authorId', 'fullName occupation profileImageUrl connectionsCount')
      .lean();

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    res.status(200).json({ success: true, data: post });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new post
// @route   POST /api/v1/posts
// @access  Private
const createPost = async (req, res, next) => {
  try {
    const { content, images } = req.body;

    if (!content && (!images || images.length === 0)) {
      return res.status(400).json({ success: false, message: 'Post must contain text content or images' });
    }

    const post = await Post.create({
      authorId: req.user._id,
      content: content || '',
      images: Array.isArray(images) ? images : (images ? [images] : []),
      likesCount: 0,
      sharesCount: 0,
    });

    const populatedPost = await Post.findById(post._id).populate(
      'authorId',
      'fullName occupation profileImageUrl connectionsCount'
    );

    res.status(201).json({ success: true, data: populatedPost });
  } catch (error) {
    next(error);
  }
};

// @desc    Like a post
// @route   POST /api/v1/posts/:id/like
// @access  Private
const likePost = async (req, res, next) => {
  try {
    const post = await Post.findByIdAndUpdate(
      req.params.id,
      { $inc: { likesCount: 1 } },
      { returnDocument: 'after' }
    ).populate('authorId', 'fullName occupation profileImageUrl connectionsCount');

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    res.status(200).json({ success: true, data: post });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPosts,
  getPostById,
  createPost,
  likePost,
};
