import mongoose from 'mongoose'

const searchTotalSchema = new mongoose.Schema(
  {
    day: { type: String, required: true, unique: true },
    impressions: { type: Number, required: true, min: 0 },
    clicks: { type: Number, required: true, min: 0 },
  },
  { timestamps: true },
)

export const SearchTotal = mongoose.model('SearchTotal', searchTotalSchema)
