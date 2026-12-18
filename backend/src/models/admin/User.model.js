import mongoose from 'mongoose'

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    role: { type: String, default: 'staff', trim: true },
    state: { type: String, enum: ['active', 'pending', 'inactive'], default: 'active' },
    profile: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true },
)

export const User = mongoose.model('User', userSchema)
