import axios from 'axios'
import type { LeaderboardEntry } from '../types'

export const api = axios.create({ baseURL: '/api', timeout: 8000 })

export const fetchLeaderboard = async (limit = 50): Promise<LeaderboardEntry[]> =>
  (await api.get<LeaderboardEntry[]>('/leaderboard', { params: { limit } })).data

/** Live leaderboard over WebSocket (/ws/leaderboard). Returns a function that closes it. */
export function openLeaderboardSocket(onEntries: (e: LeaderboardEntry[]) => void, onState: (live: boolean) => void): () => void {
  let ws: WebSocket | null = null
  let closed = false
  let retry: number | undefined

  const connect = () => {
    const proto = location.protocol === 'https:' ? 'wss' : 'ws'
    ws = new WebSocket(`${proto}://${location.host}/ws/leaderboard`)
    ws.onopen = () => onState(true)
    ws.onmessage = (ev) => {
      try {
        const msg = JSON.parse(ev.data)
        if (msg.type === 'leaderboard') onEntries(msg.entries)
      } catch { /* ignore malformed messages */ }
    }
    ws.onclose = () => {
      onState(false)
      if (!closed) retry = window.setTimeout(connect, 3000)
    }
    ws.onerror = () => ws?.close()
  }
  connect()
  return () => {
    closed = true
    window.clearTimeout(retry)
    ws?.close()
  }
}
