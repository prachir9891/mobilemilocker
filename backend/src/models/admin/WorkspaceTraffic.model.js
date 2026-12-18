import mongoose from 'mongoose'

const workspaceTrafficSchema = new mongoose.Schema(
  {
    day: { type: String, required: true },
    path: { type: String, required: true },
    visitId: { type: String, required: true },
    source: { type: String, required: true },
    views: { type: Number, default: 0 },
    clicks: { type: Number, default: 0 },
  },
  { timestamps: true },
)

workspaceTrafficSchema.index({ day: 1, path: 1, visitId: 1, source: 1 }, { unique: true })

export const WorkspaceTraffic = mongoose.model('WorkspaceTraffic', workspaceTrafficSchema)
