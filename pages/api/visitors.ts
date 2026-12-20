import type { NextApiRequest, NextApiResponse } from 'next'
import { Presence, validId } from '../../scripts/visitor-worker'

const presence = new Presence()
export const config = { api: { bodyParser: { sizeLimit: '128b' } } }

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') return res.status(405).end()
  if (req.headers['sec-fetch-site'] === 'cross-site') return res.status(403).end()
  if (!validId(req.body)) return res.status(400).end()
  res.json({ visitors: presence.record(req.body) })
}
