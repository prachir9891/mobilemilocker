import {
  changeEmail,
  deleteMedia,
  listAlerts,
  listEmailQueue,
  listMedia,
  listSeoEntries,
  markAlertsRead,
  retryEmail,
  updateSeoEntry,
  updateMedia,
  uploadMedia,
} from '../../services/admin/operations.service.js'
import { asyncHandler } from '../../utils/asyncHandler.js'

export const getMediaAction = asyncHandler(async (_req, res) => {
  res.status(200).json(await listMedia())
})

export const postMediaAction = asyncHandler(async (req, res) => {
  const id = req.params.id || req.query.id
  res.status(id ? 200 : 201).json(id ? await updateMedia(id, req.body || {}, req.user) : await uploadMedia(req.body || {}))
})

export const deleteMediaAction = asyncHandler(async (req, res) => {
  res.status(200).json(await deleteMedia(req.params.id || req.query.id))
})

export const getSeoAction = asyncHandler(async (_req, res) => {
  res.status(200).json(await listSeoEntries())
})

export const postSeoAction = asyncHandler(async (req, res) => {
  res.status(200).json(await updateSeoEntry(req.params.id || req.query.id, req.body || {}))
})

export const getEmailAction = asyncHandler(async (_req, res) => {
  res.status(200).json(await listEmailQueue())
})

export const postEmailAction = asyncHandler(async (req, res) => {
  res.status(200).json(await retryEmail(req.params.id || req.query.id))
})

export const updateEmailAction = asyncHandler(async (req, res) => {
  res.status(200).json(await changeEmail(req.params.id || req.query.id, req.body || {}))
})

export const deleteEmailAction = asyncHandler(async (req, res) => {
  res.status(200).json(await changeEmail(req.params.id || req.query.id, {}, true))
})

export const deleteSeoAction = asyncHandler(async (req, res) => {
  res.status(200).json(await updateSeoEntry(req.params.id || req.query.id, {}))
})

export const getAlertsAction = asyncHandler(async (req, res) => {
  res.status(200).json(await listAlerts(req.user))
})

export const postAlertsAction = asyncHandler(async (req, res) => {
  res.status(200).json(await markAlertsRead(req.user, req.body?.ids))
})
