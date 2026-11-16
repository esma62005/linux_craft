import { api } from './api'
import type { Mission, SubmitResult } from '../types'

export const listMissions = async (): Promise<Mission[]> => (await api.get<Mission[]>('/missions')).data

export const submitMission = async (missionId: number, playerId: number, answer: string): Promise<SubmitResult> =>
  (await api.post<SubmitResult>(`/missions/${missionId}/submit`, { player_id: playerId, mission_id: missionId, answer })).data
