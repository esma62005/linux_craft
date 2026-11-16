// Pure terminal simulator: takes a command line and a virtual file system, returns what to print.
// It never runs real commands.
import type { Dir, FSNode } from '../data/fileSystems'

export type LineKind = '' | 'u' | 'p' | 'e' | 'g'
export interface Line { text: string; kind: LineKind }

export interface ExecContext {
  fs: Dir
  home: string[]
  cwd: string[]
}

export interface ExecResult {
  lines: Line[]
  cwd: string[]
  clear: boolean
  /** absolute paths of files that were printed with cat */
  reads: string[]
  /** learning events: any | hidden | map | search */
  flags: string[]
}

const isDir = (n: FSNode | undefined): n is Dir => typeof n === 'object' && n !== null

export function resolve(ctx: ExecContext, path: string): string[] {
  const out = path.startsWith('/') ? [] : [...ctx.cwd]
  for (const part of path.split('/')) {
    if (!part || part === '.') continue
    if (part === '..') out.pop()
    else if (part === '~') out.splice(0, out.length, ...ctx.home)
    else out.push(part)
  }
  return out
}

export function lookup(fs: Dir, parts: string[]): FSNode | undefined {
  let node: FSNode = fs
  for (const key of parts) {
    if (!isDir(node) || !(key in node)) return undefined
    node = node[key]
  }
  return node
}

function walkAll(node: Dir, base: string[], cb: (path: string[], value: FSNode) => void): void {
  for (const key of Object.keys(node)) {
    const p = [...base, key]
    cb(p, node[key])
    const child = node[key]
    if (isDir(child)) walkAll(child, p, cb)
  }
}

function globToRegExp(glob: string): RegExp {
  const escaped = glob.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.')
  return new RegExp('^' + escaped + '$')
}

export function execute(line: string, ctx: ExecContext): ExecResult {
  const res: ExecResult = { lines: [], cwd: ctx.cwd, clear: false, reads: [], flags: ['any'] }
  const out = (text: string, kind: LineKind = '') => { res.lines.push({ text, kind }) }
  const tokens = (line.match(/"[^"]*"|'[^']*'|\S+/g) ?? []).map((x) => x.replace(/^["']|["']$/g, ''))
  const cmd = tokens[0]
  const args = tokens.slice(1)
  const flags = args.filter((x) => /^-/.test(x))
  const pa = args.filter((x) => !/^-/.test(x))

  switch (cmd) {
    case 'help':
      out('pwd, ls [-a], cd <dir>, cat <file>, find <dir> -name <pattern>, grep -r <text> <dir>, clear')
      break
    case 'pwd':
      out('/' + ctx.cwd.join('/'))
      break
    case 'clear':
      res.clear = true
      break
    case 'ls': {
      const target = resolve(ctx, pa[0] ?? '.')
      const node = lookup(ctx.fs, target)
      if (node === undefined) out(`ls: cannot access '${pa[0]}': No such file or directory`, 'e')
      else if (!isDir(node)) out(target[target.length - 1])
      else {
        const showAll = flags.some((f) => f.includes('a'))
        if (showAll) res.flags.push('hidden')
        const names = Object.keys(node)
          .filter((k) => showAll || !k.startsWith('.'))
          .sort()
          .map((k) => (isDir(node[k]) ? k + '/' : k))
        out(names.join('  ') || '(empty)', 'p')
      }
      break
    }
    case 'cd': {
      const target = resolve(ctx, pa[0] ?? '~')
      const node = lookup(ctx.fs, target)
      if (node === undefined) out(`cd: ${pa[0]}: No such file or directory`, 'e')
      else if (!isDir(node)) out(`cd: ${pa[0]}: Not a directory`, 'e')
      else res.cwd = target
      break
    }
    case 'cat': {
      if (!pa[0]) { out('cat: missing file operand', 'e'); break }
      const target = resolve(ctx, pa[0])
      const node = lookup(ctx.fs, target)
      if (node === undefined) out(`cat: ${pa[0]}: No such file or directory`, 'e')
      else if (isDir(node)) out(`cat: ${pa[0]}: Is a directory`, 'e')
      else {
        out(node)
        res.reads.push('/' + target.join('/'))
        const last = target[target.length - 1]
        if (last.startsWith('.')) res.flags.push('hidden')
        if (last === 'map.txt') res.flags.push('map')
      }
      break
    }
    case 'find': {
      const i = args.indexOf('-name')
      if (i < 0 || !args[i + 1]) { out('Usage: find <dir> -name <pattern>', 'e'); break }
      const pattern = args[i + 1]
      const base = resolve(ctx, pa[0] && pa[0] !== pattern ? pa[0] : '.')
      const node = lookup(ctx.fs, base)
      if (!isDir(node)) { out('find: path not found', 'e'); break }
      res.flags.push('search')
      const re = globToRegExp(pattern)
      const found: string[] = []
      walkAll(node, base, (p) => { if (re.test(p[p.length - 1])) found.push('/' + p.join('/')) })
      out(found.join('\n') || '(no match)')
      break
    }
    case 'grep': {
      if (!flags.some((f) => f.includes('r'))) { out('Try: grep -r <text> <dir>', 'e'); break }
      if (!pa[0]) { out('grep: missing pattern', 'e'); break }
      const base = resolve(ctx, pa[1] ?? '.')
      const node = lookup(ctx.fs, base)
      if (node === undefined) { out('grep: path not found', 'e'); break }
      res.flags.push('search')
      const found: string[] = []
      if (isDir(node)) walkAll(node, base, (p, v) => { if (typeof v === 'string' && v.includes(pa[0])) found.push('/' + p.join('/') + ': ' + v) })
      out(found.join('\n') || '(no match)')
      break
    }
    default:
      out(`${cmd}: command not found. Type help`, 'e')
  }
  return res
}
