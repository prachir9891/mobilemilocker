import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'

const fields = {
  name: 120,
  number: 32,
  email: 254,
  requirement: 160,
  budget: 100,
  message: 4000,
}

const bodyLimit = 24_000
const requestIdPattern = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i

export function sendJson(response, status, data) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  })
  response.end(JSON.stringify(data))
}

export function createInquiriesHandler({
  filename = process.env.INQUIRIES_DB || resolve('data/inquiries.sqlite'),
} = {}) {
  let database
  let insert

  function connect() {
    if (insert) return insert
    if (filename !== ':memory:') {
      mkdirSync(dirname(filename), { recursive: true, mode: 0o700 })
    }
    database = new DatabaseSync(filename)
    database.exec(
      'PRAGMA busy_timeout = 5000; PRAGMA journal_mode = WAL;' +
        'CREATE TABLE IF NOT EXISTS inquiries (' +
        '  id TEXT PRIMARY KEY, created_at TEXT NOT NULL, name TEXT NOT NULL,' +
        '  number TEXT NOT NULL, email TEXT NOT NULL, requirement TEXT NOT NULL,' +
        '  budget TEXT NOT NULL, message TEXT NOT NULL' +
        ') STRICT;',
    )
    insert = database.prepare(
      'INSERT INTO inquiries VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO NOTHING',
    )
    return insert
  }

  function close() {
    database?.close()
    database = undefined
    insert = undefined
  }

  async function handle(request, response, next) {
    if (request.url?.split('?')[0] !== '/api/inquiries') {
      if (next) return next()
      return false
    }

    if (request.method !== 'POST') {
      response.setHeader('Allow', 'POST')
      sendJson(response, 405, { message: 'Use POST to submit an inquiry.' })
      return true
    }

    if (!/^application\/json(?:\s*;|$)/i.test(request.headers['content-type'] || '')) {
      sendJson(response, 415, { message: 'Submit the inquiry as JSON.' })
      return true
    }

    const chunks = []
    let size = 0
    try {
      for await (const chunk of request.iterator({ destroyOnReturn: false })) {
        size += chunk.length
        if (size > bodyLimit) {
          sendJson(response, 413, { message: 'Your message is too long.' })
          request.resume()
          return true
        }
        chunks.push(chunk)
      }
    } catch {
      if (!response.destroyed) sendJson(response, 400, { message: 'The request could not be read.' })
      return true
    }

    let input
    try {
      input = JSON.parse(Buffer.concat(chunks).toString('utf8'))
    } catch {
      sendJson(response, 400, { message: 'Enter valid contact details and try again.' })
      return true
    }

    if (!input || typeof input !== 'object' || input.website || !requestIdPattern.test(input.id ?? '')) {
      sendJson(response, 400, { message: 'Enter valid contact details and try again.' })
      return true
    }

    const values = {}
    for (const [name, maximum] of Object.entries(fields)) {
      const value = typeof input[name] === 'string' ? input[name].trim() : ''
      if (!value || value.length > maximum) {
        sendJson(response, 400, { message: 'Complete all fields and check their lengths.' })
        return true
      }
      values[name] = value
    }

    const digits = values.number.replace(/\D/g, '')
    if (
      !/^\S+@\S+\.\S+$/.test(values.email) ||
      !/^[+\d\s().-]+$/.test(values.number) ||
      digits.length < 7 ||
      digits.length > 15
    ) {
      sendJson(response, 400, { message: 'Enter a valid email address and phone number.' })
      return true
    }

    try {
      connect().run(input.id, new Date().toISOString(), ...Object.values(values))
      sendJson(response, 201, { message: 'Thank you. Your inquiry has been submitted.' })
    } catch (error) {
      console.error('Could not save inquiry', error.code || error.name)
      sendJson(response, 503, { message: 'The form is temporarily unavailable. Please try again.' })
    }
    return true
  }

  return { handle, close }
}
