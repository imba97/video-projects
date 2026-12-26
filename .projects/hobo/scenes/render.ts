import { resolve } from 'node:path'
import process from 'node:process'
import { renderMotion } from '../../tools/render/motion.ts'

const groups = new Map<string, [directory: string, names: string[]]>([
  [
    'start',
    [
      'start',
      ['01-02-connect', '02-03-run'],
    ],
  ],
  [
    'principles',
    [
      'principles',
      ['04-06-keys', '07-sign', '08-alias'],
    ],
  ],
  [
    'demo',
    [
      'demo',
      Array.from({ length: 13 }, (_, i) => String(i + 9).padStart(2, '0')),
    ],
  ],
  [
    'network',
    [
      'network-timed',
      ['22-24-network'],
    ],
  ],
  [
    'ending',
    [
      'ending',
      ['25-travel', '26-repo'],
    ],
  ],
  [
    'alias',
    [
      'alias',
      ['ssh-config'],
    ],
  ],
  [
    'opening',
    [
      'opening',
      ['01-codex', '02-keys'],
    ],
  ],
  [
    'film',
    [
      'motion',
      ['01-hobo', '02-deploy', '03-sign'],
    ],
  ],
])

async function main() {
  const flag = process.argv[2]
  const full = [
    'start',
    'principles',
    'demo',
    'network',
    'ending',
  ]
  if (!flag || flag === '--help') {
    console.log('用 --all 重绘整片，或选择一组 --start / --principles / --demo / --network / --ending。试镜用 --film / --opening / --alias。')
    return
  }
  for (const entry of flag === '--all'
    ? full
    : [
        flag.replace(/^--/, ''),
      ]) {
    const group = groups.get(entry)
    if (!group)
      throw new Error(`未知分镜组 ${flag}`)
    const [directory, names] = group
    await renderMotion(
      resolve(import.meta.dirname, `${entry}.ts`),
      resolve(import.meta.dirname, '../previews', directory),
      names,
    )
  }
}

void main()
