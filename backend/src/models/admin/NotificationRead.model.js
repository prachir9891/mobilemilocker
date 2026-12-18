import mongoose from 'mongoose'

const notificationReadSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    entityId: { type: String, required: true },
    readAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
)

notificationReadSchema.index({ userId: 1, entityId: 1 }, { unique: true })

export const NotificationRead = mongoose.model('NotificationRead', notificationReadSchema)
