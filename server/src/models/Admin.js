import mongoose from 'mongoose';
const adminSchema = new mongoose.Schema({
  name: { type: String, default: 'Administrator' },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  passwordResetCodeHash: { type: String, default: null },
  passwordResetExpires: { type: Date, default: null }
}, { timestamps: true });
export default mongoose.model('Admin', adminSchema);
