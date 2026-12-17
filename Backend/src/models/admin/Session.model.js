import mongoose from 'mongoose'

const sessionSchema = new mongoose.Schema(
  {
    token: { type: String, required: true, unique: true, index: true },
    csrf: { type: String, required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    expiresAt: { type: Date, required: true, index: true },
    historyId: { type: mongoose.Schema.Types.ObjectId, ref: 'History', default: null },
  },
  { timestamps: true },
)

export const Session = mongoose.model('Session', sessionSchema)
