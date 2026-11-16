import { api } from './api'
import type { Character, CompleteResult, InventoryItem, Player } from '../types'

export const createPlayer = async (name: string, character: Character, maxLives: number): Promise<Player> =>
  (await api.post<Player>('/players', { name, character, max_lives: maxLives })).data

export const getPlayer = async (id: number): Promise<Player> => (await api.get<Player>(`/players/${id}`)).data

export const getInventory = async (id: number): Promise<InventoryItem[]> =>
  (await api.get<InventoryItem[]>(`/inventory/${id}`)).data

export const completeGame = async (playerId: number, livesLeft: number, seconds: number): Promise<CompleteResult> =>
  (await api.post<CompleteResult>('/game/complete', { player_id: playerId, lives_left: livesLeft, seconds })).data
