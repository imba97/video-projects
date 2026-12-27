import { createHash } from 'node:crypto'
import { existsSync, readdirSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import process from 'node:process'

function fontRoots() {
  if (process.platform === 'win32') {
    const local = process.env.LOCALAPPDATA ?? join(homedir(), 'AppData/Local')
    return [
      join(process.env.WINDIR ?? 'C:/Windows', 'Fonts'),
      join(local, 'Microsoft/Windows/Fonts'),
    ]
  }
  if (process.platform === 'darwin') {
    return [
      '/System/Library/Fonts',
      '/Library/Fonts',
      join(homedir(), 'Library/Fonts'),
    ]
  }
  return [
    '/usr/share/fonts',
    '/usr/local/share/fonts',
    join(homedir(), '.fonts'),
    join(process.env.XDG_DATA_HOME ?? join(homedir(), '.local/share'), 'fonts'),
  ]
}

// 每次渲染只扫描一次字体元数据，字体目录之外的自定义资源仍可通过 revision 失效。
export function fontSignature(roots = fontRoots()) {
  const records: string[] = []
  function walk(dir: string) {
    if (!existsSync(dir))
      return
    for (const item of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, item.name)
      if (item.isDirectory()) {
        walk(path)
      }
      else if (/\.(?:ttf|ttc|otf|otc|woff2?|dfont)$/i.test(item.name)) {
        const { size, mtimeNs, ctimeNs, ino } = statSync(path, { bigint: true })
        records.push(JSON.stringify([
          path,
          String(size),
          String(mtimeNs),
          String(ctimeNs),
          String(ino),
        ]))
      }
    }
  }
  for (const root of roots)walk(root)
  return createHash('sha256').update(records.sort().join('\n')).digest('hex')
}
