import { ITEM_INFO } from '../data/items'
import { useGameStore } from '../store/gameStore'

export default function Inventory() {
  const items = useGameStore((s) => s.inventory)
  return (
    <div className="panel">
      <h2>🎒 Inventory</h2>
      {items.length === 0 ? (
        <p className="text-sm text-muted">Empty. Complete missions to collect items.</p>
      ) : (
        <ul className="m-0 grid list-none grid-cols-3 gap-2 p-0">
          {items.map((i) => {
            const info = ITEM_INFO[i.item] ?? { icon: '📦', label: i.item }
            return (
              <li key={i.item} className="relative rounded-md border-2 border-line bg-[#14233a] p-2 text-center" title={info.label}>
                <div className="text-2xl" aria-hidden="true">{info.icon}</div>
                <div className="text-[11px] leading-tight text-muted">{info.label}</div>
                {i.quantity > 1 && <span className="absolute right-1 top-0.5 text-xs text-gold">×{i.quantity}</span>}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
