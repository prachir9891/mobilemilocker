import { createServer } from 'node:http'
import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { dirname, extname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { request as httpRequest } from 'node:http'
import { request as httpsRequest } from 'node:https'
import { sendJson } from './inquiries.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../dist')
const index = resolve(root, 'index.html')
const port = Number(process.env.PORT || 4173)
const apiTarget = new URL(process.env.API_TARGET || 'http://127.0.0.1:3019')
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.gif': 'image/gif',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
}

await stat(index).catch(() => {
  throw new Error('Build the site with npm run build before starting the server.')
})

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://localhost')
    if (/^\/(?:api|uploads)(?:\/|$)/.test(url.pathname)) {
      const proxy = (apiTarget.protocol === 'https:' ? httpsRequest : httpRequest)(new URL(request.url, apiTarget), {
        method: request.method,
        headers: { ...request.headers, host: apiTarget.host },
      }, (upstream) => {
        response.writeHead(upstream.statusCode, upstream.headers)
        upstream.pipe(response)
      })
      proxy.on('error', () => {
        if (!response.headersSent) sendJson(response, 502, { message: 'The service is unavailable. Please try again.' })
        else response.destroy()
      })
      request.pipe(proxy)
      return
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      response.setHeader('Allow', 'GET, HEAD')
      sendJson(response, 405, { message: 'Method not allowed.' })
      return
    }

    let filename = resolve(root, '.' + decodeURIComponent(url.pathname))
    if (filename !== root && !filename.startsWith(root + sep)) {
      sendJson(response, 404, { message: 'Page not found.' })
      return
    }

    let info = await stat(filename).catch(() => undefined)
    if (!info?.isFile()) {
      if (/^\/(?:assets|reference)\//.test(url.pathname)) {
        sendJson(response, 404, { message: 'Asset not found.' })
        return
      }
      filename = index
      info = await stat(filename)
    }

    response.writeHead(200, {
      'Content-Type': mime[extname(filename)] ?? 'application/octet-stream',
      'Content-Length': info.size,
      'Cache-Control': filename.startsWith(resolve(root, 'assets') + sep)
        ? 'public, max-age=31536000, immutable'
        : 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    })
    if (request.method === 'HEAD') response.end()
    else
      createReadStream(filename)
        .on('error', () => response.destroy())
        .pipe(response)
  } catch (error) {
    if (!response.headersSent) {
      if (error instanceof URIError) sendJson(response, 400, { message: 'Invalid URL.' })
      else sendJson(response, 500, { message: 'The request could not be completed.' })
    } else {
      response.destroy()
    }
  }
})

server.listen(port, process.env.HOST || '127.0.0.1', () => {
  console.log(
    'Mobile EMI Locker is available at http://' + (process.env.HOST || '127.0.0.1') + ':' + port,
  )
})
