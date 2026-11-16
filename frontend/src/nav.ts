import { useGameStore } from './store/gameStore'

/** The projector screen keeps its old address: http://<ip>:8000/#board */
export const openBoard = () => { location.hash = 'board' }

export function leaveBoard() {
  history.replaceState(null, '', location.pathname + location.search)
  useGameStore.getState().setPage('menu')
}
