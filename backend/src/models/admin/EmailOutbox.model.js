import mongoose from 'mongoose'

const emailOutboxSchema = new mongoose.Schema(
  {
    inquiryId: { type: String, default: '' },
    recipient: { type: String, required: true },
    subject: { type: String, required: true },
    body: { type: String, default: '' },
    state: { type: String, enum: ['queued', 'sent', 'failed'], default: 'queued' },
    attempts: { type: Number, default: 0 },
    lastError: { type: String, default: '' },
    sentAt: { type: Date, default: null },
  },
  { timestamps: true },
)

export const EmailOutbox = mongoose.model('EmailOutbox', emailOutboxSchema)
