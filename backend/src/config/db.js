import mongoose from 'mongoose'
import { env } from './env.js'

export async function connectDB() {
  mongoose.set('strictQuery', true)
  const conn = await mongoose.connect(env.mongoUri, {
    serverSelectionTimeoutMS: 5000,
  })
  console.log(`[Backend] MongoDB connected: ${conn.connection.host}/${conn.connection.name}`)
  return conn
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect()
  }
}

export function getDbStatus() {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  }
  return states[mongoose.connection.readyState] || 'unknown'
}

export function isDbConnected() {
  return mongoose.connection.readyState === 1
}

export function getWebsiteConnection() {
  return mongoose.connection.useDb(env.websiteDbName, { useCache: true })
}
