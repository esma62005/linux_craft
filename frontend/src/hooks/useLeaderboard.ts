import { useEffect, useRef, useState } from 'react'
import { fetchLeaderboard, openLeaderboardSocket } from '../services/api'
import type { LeaderboardEntry } from '../types'

/** Live leaderboard: WebSocket first, with a polling fallback when the socket is down. */
export function useLeaderboard(limit: number) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([])
  const [live, setLive] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const liveRef = useRef(false)

  useEffect(() => {
    let alive = true
    const load = () =>
      fetchLeaderboard(limit)
        .then((e) => { if (alive) { setEntries(e); setLoaded(true) } })
        .catch(() => { if (alive) setLoaded(true) })
    load()
    const close = openLeaderboardSocket(
      (e) => { if (alive) { setEntries(e.slice(0, limit)); setLoaded(true) } },
      (isLive) => { liveRef.current = isLive; if (alive) setLive(isLive) },
    )
    const poll = window.setInterval(() => { if (!liveRef.current) load() }, 5000)
    return () => { alive = false; close(); window.clearInterval(poll) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [limit])

  return { entries, live, loaded }
}
