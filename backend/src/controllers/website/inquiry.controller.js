import { createInquiry } from '../../services/website/inquiry.service.js'
import { asyncHandler } from '../../utils/asyncHandler.js'

export const submitInquiry = asyncHandler(async (req, res) => {
  const inquiry = await createInquiry(req.body)
  res.status(201).json({
    ok: true,
    id: inquiry._id,
    message: 'Thank you! Your request has been saved.',
  })
})
