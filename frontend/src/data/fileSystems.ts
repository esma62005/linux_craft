// Virtual file systems for the simulated terminal. Nothing here touches the real computer.
export type FSNode = string | { [name: string]: FSNode }
export type Dir = { [name: string]: FSNode }

export const FS1: Dir = {
  home: {
    steve: {
      'readme.txt': 'Welcome, Steve! The gate is locked. Collect 3 keys. The first one is hidden in this folder. Try: ls -a',
      '.key1': 'KEY-1: Oak key (Great! The others are inside the village folder)',
      village: {
        'notes.txt': 'Key 2 is at the market and key 3 by the well. Hidden files start with a dot.',
        market: { 'stall.txt': 'Apples, bread and stones. No keys in plain sight.', '.key2': 'KEY-2: Stone key' },
        well: {
          'bucket.txt': 'An empty bucket. Look for a hidden file.',
          '.key3': 'KEY-3: Iron key',
          '.cellar': {
            'chest.txt': 'SECRET ROOM FOUND! The chest holds an extra heart and a note: Even root started as a beginner.',
          },
        },
      },
    },
  },
}

export const FS2: Dir = {
  cave: {
    entrance: {
      'torch.txt': 'An old torch.',
      'map.txt': 'Ore is buried in 3 files named *ore*. Try: find / -name "*ore*"  or  grep -r ORE /cave',
    },
    tunnel1: { 'gravel.txt': 'Only gravel.', deep: { 'iron_ore.txt': 'ORE: iron block collected!', 'bats.txt': 'Bats!' } },
    tunnel2: {
      'gold_ore.txt': 'ORE: gold block collected!',
      'sand.txt': 'Sand.',
      '.room': { 'chest.txt': 'SECRET ROOM FOUND! Old admins left this note: sudo is powerful, so use it wisely.' },
    },
    tunnel3: { 'rocks.txt': 'Rocks.', lava: { '.diamond_ore.txt': 'ORE: diamond block collected!', 'warning.txt': 'Beware of lava!' } },
  },
}

/** Reading one of these files completes the mission with that code (the path is the answer sent to the server). */
export const GOALS: Record<string, string> = {
  '/home/steve/.key1': 'village_key1',
  '/home/steve/village/market/.key2': 'village_key2',
  '/home/steve/village/well/.key3': 'village_key3',
  '/home/steve/village/well/.cellar/chest.txt': 'village_secret',
  '/cave/tunnel1/deep/iron_ore.txt': 'dungeon_ore1',
  '/cave/tunnel2/gold_ore.txt': 'dungeon_ore2',
  '/cave/tunnel3/lava/.diamond_ore.txt': 'dungeon_ore3',
  '/cave/tunnel2/.room/chest.txt': 'dungeon_secret',
}
