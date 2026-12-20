import test from 'node:test'
import assert from 'node:assert/strict'
import worker, { Presence } from './visitor-worker.ts'

test('Cloudflare routes and counts', async () => {
  const rooms = new Map()
  const env = {
    ASSETS: { fetch: (req) => new Response(new URL(req.url).pathname) },
    PRESENCE: {
      idFromName: (name) => name,
      get(name) {
        if (!rooms.has(name)) rooms.set(name, new Presence())
        return rooms.get(name)
      },
    },
  }
  const site = 'https://avenixhq.in'
  const send = (id, host = site, origin = host) =>
    worker.fetch(
      new Request(host + '/api/visitors', {
        method: 'POST',
        headers: { Origin: origin, 'Content-Length': '32' },
        body: id.repeat(32),
      }),
      env
    )
  const count = async (...args) => (await (await send(...args)).json()).visitors
  assert.equal(await (await worker.fetch(new Request(site + '/blog/'), env)).text(), '/blog/')
  assert.equal(await count('a'), 1)
  assert.equal(await count('a'), 1)
  assert.equal(await count('b', 'https://www.avenixhq.in'), 2)
  assert.equal(await count('c', 'https://preview.workers.dev'), 1)
  assert.equal((await send('z')).status, 400)
  assert.equal((await send('a', site, 'https://example.org')).status, 403)
})

test('inactive browsers expire after two minutes', () => {
  const presence = new Presence()
  assert.equal(presence.record('a', 0), 1)
  assert.equal(presence.record('b', 119999), 2)
  assert.equal(presence.record('b', 120000), 1)
})
