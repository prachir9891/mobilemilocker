import mongoose from 'mongoose'

const historySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    actorName: { type: String, default: '' },
    type: { type: String, required: true, index: true },
    at: { type: Date, default: Date.now, index: true },
    detail: { type: String, default: '' },
    lastSeenAt: { type: Date, default: Date.now },
    endedAt: { type: Date, default: null },
    activeSeconds: { type: Number, default: 0 },
    ip: { type: String, default: '127.0.0.1' },
    userAgent: { type: String, default: '' },
    device: { type: String, default: 'Desktop' },
    browser: { type: String, default: 'Browser' },
    city: { type: String, default: '' },
    encryptedPassword: { type: String, default: '', select: false },
  },
  { timestamps: true },
)

historySchema.index({ userId: 1, type: 1, at: -1 })

export const History = mongoose.model('History', historySchema)
