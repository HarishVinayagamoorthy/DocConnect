const mongoose = require('mongoose');

const chatSchema = new mongoose.Schema({
  senderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  receiverId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  message: {
    type: String,
    default: '',
  },
  sharedPostId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Post',
  },
  read: {
    type: Boolean,
    default: false,
  },
}, { timestamps: true });

chatSchema.index({ senderId: 1, receiverId: 1, createdAt: 1 });
chatSchema.index({ receiverId: 1, read: 1 });

module.exports = mongoose.model('Chat', chatSchema);
