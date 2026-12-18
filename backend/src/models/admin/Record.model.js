import mongoose from 'mongoose'
import { getRecordModel } from '../Record.model.js'

export function getCollectionModel(collectionKey) {
  return getRecordModel(mongoose.connection, 'Admin', collectionKey)
}
