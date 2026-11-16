export const ITEM_INFO: Record<string, { icon: string; label: string }> = {
  OAK_KEY: { icon: '🗝️', label: 'Oak key' },
  STONE_KEY: { icon: '🔑', label: 'Stone key' },
  IRON_KEY: { icon: '🔐', label: 'Iron key' },
  IRON_BLOCK: { icon: '⬜', label: 'Iron block' },
  GOLD_BLOCK: { icon: '🟨', label: 'Gold block' },
  DIAMOND: { icon: '💎', label: 'Diamond' },
  ANCIENT_NOTE: { icon: '📜', label: 'Ancient note' },
  TOWER_SEAL: { icon: '🛡️', label: 'Tower seal' },
  BUG_CORE: { icon: '🐞', label: 'Bug core' },
  FIREWALL_SHARD: { icon: '🔥', label: 'Firewall shard' },
  KERNEL_CRYSTAL: { icon: '🔮', label: 'Kernel crystal' },
}

export const RANKS = [
  { min: 1200, title: 'Kernel Guardian' },
  { min: 900, title: 'Linux Master' },
  { min: 600, title: 'Linux Explorer' },
  { min: 0, title: 'Linux Beginner' },
]

export const rankFor = (score: number) => (RANKS.find((r) => score >= r.min) ?? RANKS[RANKS.length - 1]).title
