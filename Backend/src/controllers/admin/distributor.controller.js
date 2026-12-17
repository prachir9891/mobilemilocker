import {
  getDistributorById,
  getDistributorDocument,
  getDistributorSection,
  handleDistributorMutation,
  listDistributors,
  listStockistOptions,
} from '../../services/admin/distributor.service.js'
import { asyncHandler } from '../../utils/asyncHandler.js'

export const getDistributorsAction = asyncHandler(async (req, res) => {
  if (req.query.options === '1') {
    return res.status(200).json(await listStockistOptions())
  }
  const id = req.params.id || req.query.id
  const docKey = req.query.document
  if (id && docKey) {
    const file = await getDistributorDocument(id, String(docKey))
    res.setHeader('Content-Type', file.type)
    return res.status(200).send(file.buffer)
  }
  if (id && req.query.section) {
    return res.status(200).json(await getDistributorSection(id, String(req.query.section)))
  }
  if (id) {
    return res.status(200).json(await getDistributorById(id, { edit: req.query.edit === '1' }))
  }
  return res.status(200).json(await listDistributors(req.query))
})

export const postDistributorsAction = asyncHandler(async (req, res) => {
  const id = req.params.id || req.query.id || ''
  const result = await handleDistributorMutation(req.user, id, req.body || {})
  res.status(id ? 200 : 201).json(result)
})
