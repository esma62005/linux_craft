import { Component, type ErrorInfo, type ReactNode } from 'react'
import { useGameStore } from '../store/gameStore'

interface State { error: Error | null; info: string }

/** Shows the real error on screen instead of a blank page. */
export default class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null, info: '' }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('LinuxCraft crashed:', error, info.componentStack)
    this.setState({ info: info.componentStack ?? '' })
  }

  render() {
    const { error, info } = this.state
    if (!error) return this.props.children
    return (
      <main className="mx-auto max-w-3xl p-6 pt-16">
        <div className="panel" role="alert">
          <h2>Something went wrong</h2>
          <p>Take a screenshot of this box and send it to the developer.</p>
          <pre className="mt-3 max-h-72 overflow-auto whitespace-pre-wrap rounded bg-black p-3 font-mono text-xs text-[#ff9b9b]">
            {error.name}: {error.message}
            {'\n\n'}
            {(error.stack ?? '').split('\n').slice(0, 6).join('\n')}
            {info ? '\n\nComponents:' + info.split('\n').slice(0, 8).join('\n') : ''}
          </pre>
          <div className="mt-3 flex gap-2">
            <button className="btn btn-sm" onClick={() => location.reload()}>Reload page</button>
            <button
              className="btn btn-sm btn-go"
              onClick={() => { useGameStore.getState().quitToMenu(); this.setState({ error: null, info: '' }) }}
            >
              Back to menu
            </button>
          </div>
        </div>
      </main>
    )
  }
}
