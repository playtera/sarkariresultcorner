import mongoose from 'mongoose';

const CommentSchema = new mongoose.Schema({
  slug: {
    type: String,
    required: true,
    index: true,
    trim: true,
  },
  userName: {
    type: String,
    required: true,
    trim: true,
  },
  userMobile: {
    type: String,
    trim: true,
  },
  text: {
    type: String,
    required: true,
    trim: true,
  },
  isVerified: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  }
});

export default mongoose.models.Comment || mongoose.model('Comment', CommentSchema);
