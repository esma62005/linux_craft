// Tiny event bus between React (UI) and Phaser (world). No dependency on either.
type Handler = (...args: any[]) => void

class Emitter {
  private handlers = new Map<string, Set<Handler>>()
  on(event: string, fn: Handler): () => void {
    if (!this.handlers.has(event)) this.handlers.set(event, new Set())
    this.handlers.get(event)!.add(fn)
    return () => this.off(event, fn)
  }
  off(event: string, fn: Handler): void { this.handlers.get(event)?.delete(fn) }
  emit(event: string, ...args: any[]): void { this.handlers.get(event)?.forEach((fn) => fn(...args)) }
}

/**
 * React -> Phaser:  ui:lock (boolean), dark:set (alpha), stage:complete, boss:change (index), boss:hit, boss:miss
 * Phaser -> React:  npc:interact (npc id), portal:enter
 */
export const gameEvents = new Emitter()
