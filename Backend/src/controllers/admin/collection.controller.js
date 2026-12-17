import {
  deleteCollectionRecord,
  listCollectionRecords,
  saveCollectionRecords,
} from '../../services/admin/collection.service.js'
import { asyncHandler } from '../../utils/asyncHandler.js'

export const getCollectionAction = asyncHandler(async (req, res) => {
  const result = await listCollectionRecords(req.params.collection, req.user)
  res.status(200).json(result)
})

export const postCollectionAction = asyncHandler(async (req, res) => {
  const id = req.params.id || req.query.id || ''
  const result = await saveCollectionRecords(req.params.collection, req.user, id, req.body || {})
  res.status(200).json(result)
})

export const deleteCollectionAction = asyncHandler(async (req, res) => {
  const id = req.params.id || req.query.id || ''
  const result = await deleteCollectionRecord(req.params.collection, req.user, id)
  res.status(200).json(result)
})
