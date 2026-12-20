'use client'

import { useEffect, useState } from 'react'

function browserId() {
  const key = 'avenix-presence'
  const now = Date.now()
  try {
    const [id, time] = (localStorage.getItem(key) || '').split(':')
    const current =
      /^[a-f0-9]{32}$/.test(id) && now - Number(time) < 120000
        ? id
        : crypto.randomUUID().replaceAll('-', '')
    localStorage.setItem(key, current + ':' + now)
    return current
  } catch {
    return null
  }
}

export default function VisitorCount() {
  const [count, setCount] = useState<number | null>(null)

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_VISITOR_URL || '/api/visitors'
    if (url === 'disabled') return
    const controller = new AbortController()
    async function refresh() {
      if (document.hidden) return
      try {
        const body = browserId()
        if (!body) return setCount(null)
        const response = await fetch(url, {
          method: 'POST',
          body,
          credentials: 'omit',
          referrerPolicy: 'no-referrer',
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(10000)]),
        })
        if (!response.ok) throw new Error()
        const { visitors } = await response.json()
        setCount(Number.isSafeInteger(visitors) && visitors >= 0 ? visitors : null)
      } catch {
        if (!controller.signal.aborted) setCount(null)
      }
    }
    refresh()
    const timer = setInterval(refresh, 60000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      controller.abort()
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])

  if (count === null) return null
  return (
    <div className="mb-3 flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
      <span className="h-2 w-2 rounded-full bg-emerald-500" />
      <span>
        {count.toLocaleString('en-US')} active {count === 1 ? 'visitor' : 'visitors'}
      </span>
    </div>
  )
}
