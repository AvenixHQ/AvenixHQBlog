const lifetime = 120000

export class Presence {
  private seen = new Map<string, number>()

  record(id: string, now = Date.now()) {
    for (const [key, timestamp] of this.seen) {
      if (timestamp > now - lifetime) break
      this.seen.delete(key)
    }
    this.seen.delete(id)
    this.seen.set(id, now)
    return this.seen.size
  }

  async fetch(request: Request) {
    const id = await request.text()
    if (!validId(id)) return new Response(null, { status: 400 })
    return Response.json({ visitors: this.record(id) })
  }
}

export function validId(id: unknown): id is string {
  return typeof id === 'string' && /^[a-f0-9]{32}$/.test(id)
}

type Namespace = {
  idFromName(name: string): unknown
  get(id: unknown): { fetch(request: Request): Promise<Response> }
}

const visitorWorker = {
  async fetch(request: Request, env: { PRESENCE: Namespace }) {
    const origin = request.headers.get('Origin')
    if (origin !== 'https://avenixhq.in' && origin !== 'https://www.avenixhq.in')
      return new Response(null, { status: 403 })
    if (request.method !== 'POST') return new Response(null, { status: 405 })
    if (request.headers.get('Content-Length') !== '32') return new Response(null, { status: 400 })
    const room = env.PRESENCE.get(env.PRESENCE.idFromName('avenixhq'))
    const result = await room.fetch(request)
    return new Response(result.body, {
      status: result.status,
      headers: {
        'Access-Control-Allow-Origin': origin,
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store',
      },
    })
  },
}

export default visitorWorker
