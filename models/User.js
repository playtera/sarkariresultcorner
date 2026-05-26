import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  mobile: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  dob: {
    type: String,
    trim: true,
  },
  category: {
    type: String,
    default: 'General',
    trim: true,
  },
  qualification: {
    type: String,
    default: 'Graduate',
    trim: true,
  },
  state: {
    type: String,
    default: 'Delhi',
    trim: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  }
});

export default mongoose.models.User || mongoose.model('User', UserSchema);
