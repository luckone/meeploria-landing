const events = new Set(['view','play','complete','waitlist_open','game_preview','faq_open','language_change'])
const schema = [
  `CREATE TABLE IF NOT EXISTS waitlist (
    email TEXT PRIMARY KEY, language TEXT NOT NULL, joined TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS counts (
    day TEXT, language TEXT, event TEXT, detail TEXT, total INTEGER NOT NULL DEFAULT 1,
    PRIMARY KEY(day,language,event,detail)
  )`
]

// Workers Builds can provision a new D1 database on first deployment.
// Coordinate concurrent first requests and allow retries after a failed setup.
let initialized
async function ready(db) {
  if (!initialized) {
    initialized = db.batch(schema.map(sql => db.prepare(sql))).catch(error => {
      initialized = undefined
      throw error
    })
  }
  await initialized
}

function reply(status) {
  return Response.json({ok:status===200}, {status, headers:{'Cache-Control':'no-store'}})
}

async function payload(request) {
  if (!request.body || Number(request.headers.get('content-length')) > 2048) return null
  const reader = request.body.getReader()
  const decoder = new TextDecoder()
  let text = '', bytes = 0
  while (true) {
    const {done,value} = await reader.read()
    if (done) break
    bytes += value.byteLength
    if (bytes > 2048) { await reader.cancel(); return null }
    text += decoder.decode(value,{stream:true})
  }
  try { return JSON.parse(text + decoder.decode()) } catch { return null }
}

function normalize(value) {
  if (typeof value !== 'string') return null
  const email = value.trim().toLowerCase()
  const [local,domain,...extra] = email.split('@')
  if (extra.length || !domain || email.length>254 || local.length>64) return null
  if (!/^[-a-z0-9_+.%]+$/.test(local) || local.startsWith('.') || local.endsWith('.') || local.includes('..')) return null
  if (!/^[a-z]{2,63}$/.test(domain.split('.').at(-1)) || !domain.includes('.')) return null
  if (!domain.split('.').every(part=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(part))) return null
  return email
}

// Some browsers probe MP4s with a tiny range request before starting playback.
// Static Assets can return the full file even when the client requested a range.
async function trailer(request,assets) {
  const response = await assets.fetch(request)
  if (response.status !== 200) return response
  const headers = new Headers(response.headers)
  headers.set('Accept-Ranges','bytes')
  const range = request.headers.get('Range')
  const match = range && /^bytes=(\d*)-(\d*)$/.exec(range)
  if (request.method !== 'GET' || !match || (!match[1] && !match[2]) ||
      (request.headers.has('If-Range') && request.headers.get('If-Range')!==headers.get('ETag'))) {
    return new Response(response.body,{headers})
  }
  // Only the fixed 5 MB trailer is served here.
  const video = await response.arrayBuffer()
  const size = video.byteLength
  const start = match[1] ? Number(match[1]) : Math.max(0,size-Number(match[2]))
  const end = match[1] && match[2] ? Math.min(size-1,Number(match[2])) : size-1
  if (start>end) return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}})
  headers.set('Content-Range',`bytes ${start}-${end}/${size}`)
  headers.set('Content-Length',String(end-start+1))
  return new Response(video.slice(start,end+1),{status:206,headers})
}

async function handle(request,env) {
  const {origin,pathname} = new URL(request.url)
  if (pathname === '/promo.mp4') return trailer(request,env.ASSETS)
  if (pathname === '/api/health' && request.method === 'GET') {
    await ready(env.DB)
    await env.DB.prepare('SELECT 1 FROM waitlist LEFT JOIN counts ON 0 LIMIT 1').first()
    return reply(200)
  }
  const signup = pathname === '/api/waitlist'
  if (!signup && pathname !== '/api/count') return reply(404)
  if (request.method !== 'POST') return reply(405)
  if (request.headers.get('Origin') !== origin ||
      request.headers.get('Content-Type')?.split(';')[0] !== 'application/json') return reply(403)
  const limiter = signup ? env.SIGNUPS : env.EVENTS
  const {success} = await limiter.limit({key:request.headers.get('CF-Connecting-IP') || 'local'})
  if (!success) return reply(429)
  const body = await payload(request)
  if (!['en','uk'].includes(body?.lang)) return reply(400)
  const {lang,event,detail=''} = body
  if (signup) {
    const email = normalize(body.email)
    if (!email) return reply(400)
    await ready(env.DB)
    await env.DB.prepare('INSERT INTO waitlist(email,language) VALUES (?,?) ON CONFLICT(email) DO NOTHING')
      .bind(email,lang).run()
  } else {
    if (!events.has(event)) return reply(400)
    if (event==='game_preview' ? !Number.isInteger(detail)||detail<0||detail>6 : detail!=='') return reply(400)
    if (request.headers.get('DNT')==='1'||request.headers.get('Sec-GPC')==='1') return reply(200)
    await ready(env.DB)
    await env.DB.prepare(`INSERT INTO counts(day,language,event,detail) VALUES(date('now'),?,?,?)
      ON CONFLICT(day,language,event,detail) DO UPDATE SET total=total+1`).bind(lang,event,String(detail)).run()
  }
  return reply(200)
}

export default {
  async fetch(request,env) {
    try { return await handle(request,env) }
    catch { return reply(503) }
  }
}
