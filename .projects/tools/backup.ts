import type { Entry, Workspace } from './workspace.ts'
import { strict as assert } from 'node:assert'
import { execFileSync } from 'node:child_process'
import { copyFileSync, existsSync, linkSync, mkdirSync, mkdtempSync, readdirSync, renameSync, rmSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import process from 'node:process'
import { readText, safePath, writeText } from './files.ts'
import { fileHash, Materials } from './materials.ts'

function select(root: string, folder: string, pattern: RegExp, recursive = false): string[] {
  const directory = safePath(root, folder)
  if (!existsSync(directory))
    return []
  const files: string[] = []
  for (const item of readdirSync(directory, { withFileTypes: true })) {
    if (item.name.startsWith('.') || item.name === 'node_modules')
      continue
    const path = `${folder}/${item.name}`
    if (recursive && item.isDirectory())
      files.push(...select(root, path, pattern, true))
    if (item.isFile() && pattern.test(item.name))
      files.push(path)
  }
  return files.sort()
}

export function backupFiles(workspace: Workspace, entry: Entry) {
  workspace.memory(entry)
  const { root } = workspace
  const project = `projects/${entry.path}`
  const record = `.projects/${entry.path}`
  const materials = new Materials(workspace, entry)
  const files = [
    'package.json',
    'pnpm-lock.yaml',
    'pnpm-workspace.yaml',
    'eslint.config.ts',
    'tsconfig.json',
    '.gitignore',
    ...select(root, '.projects/tools', /\.ts$/),
    ...select(root, '.projects/tools/render', /\.ts$/, true),
    ...select(root, '.projects/tools/distribution', /\.ts$/, true),
    ...select(root, '.projects/tools/voice', /\.ts$/, true),
    `${project}/AGENTS.md`,
    ...Array.from(materials.local.keys(), path => `${project}/${path}`),
    ...select(root, record, /^(?:(?:资料|文稿|分镜|投稿)\.md|(?:project|clips|materials|distribution)\.json)$/),
    ...select(root, `${record}/scenes`, /\.ts$/, true),
    ...select(root, `${record}/previews/local`, /^versions\.json$/),
    ...select(root, `${record}/previews/terminal`, /^(?!timeline\.json$)[\w-]+\.json$/),
    ...select(root, `${record}/previews`, /(?:\.(?:mp4|mov|m4a|mp3|wav|flac|srt|ass|vtt|png|jpg|webp)|^timeline\.(?:json|csv))$/i, true),
  ]
  if (entry.path.includes('/')) {
    const series = entry.path.split('/')[0]
    files.push(`projects/${series}/AGENTS.md`, ...select(root, `.projects/${series}`, /^distribution\.json$/))
  }
  return files
}

function instructions(entry: Entry) {
  return `# ${entry.name} 本地备份

1. 对照同目录的 .sha256 校验 ZIP。解压到新的空目录，保留 .projects。逐文件校验值见 SHA256SUMS.txt。
2. 原始素材和项目记忆在 projects/${entry.path}。文稿、画面源码和本地预览在 .projects/${entry.path}。仅包含本机已有文件，花生上的素材引用只保留记录。
3. 查看预览可直接打开 previews/local 中的视频。重新制作请参照项目的分镜记录，使用 Node.js 24、pnpm、FFmpeg、FFprobe、Chrome 和微软雅黑字体。先在解压根目录执行 pnpm install --frozen-lockfile --ignore-scripts。
4. 包内根索引只含本项目及所属系列。回到原仓库工作时，先核对版本，再按需恢复项目文件，勿覆盖整个工作区。

内含未发布的创作资料，请保存在私人目录。
`
}

export function verifyArchive(zip: string, expected: string[], directory: string, tar: string) {
  const dest = mkdtempSync(join(directory, 'verify-'))
  try {
    execFileSync(tar, ['-xf', zip, '-C', dest], { stdio: 'inherit' })
    assert.equal(readText(join(dest, 'SHA256SUMS.txt')), `${expected.join('\n')}\n`, '归档清单不一致')
    for (const line of expected) {
      const path = line.slice(66)
      assert.equal(fileHash(safePath(dest, path)), line.slice(0, 64), `备份内容不一致：${path}`)
    }
  }
  finally { rmSync(dest, { recursive: true, force: true }) }
}

export function backup(workspace: Workspace, entry: Entry) {
  const { root } = workspace
  const files = backupFiles(workspace, entry)
  const sums = files.map((path) => {
    assert(!/[\r\n]/.test(path), '文件名不能含换行')
    const source = safePath(root, path)
    const stat = statSync(source)
    assert(stat.isFile() && stat.size > 0, `无效文件 ${path}`)
    return `${fileHash(source)}  ${path}`
  })
  const cache = workspace.record(entry, '.cache')
  mkdirSync(cache, { recursive: true })
  const meta = mkdtempSync(join(cache, 'manifest-'))
  writeText(join(meta, 'AGENTS.md'), workspace.snapshot(entry))
  writeText(join(meta, 'RESTORE.md'), instructions(entry))
  for (const path of ['AGENTS.md', 'RESTORE.md'])
    sums.push(`${fileHash(join(meta, path))}  ${path}`)
  writeText(join(meta, 'SHA256SUMS.txt'), `${sums.join('\n')}\n`)
  const name = `${entry.path.replaceAll('/', '-')}-${new Date().toISOString().replace(/[-:.]/g, '')}`
  const out = workspace.record(entry, `exports/${name}`)
  const zip = join(out, `${name}.zip`)
  const staging = mkdtempSync(join(cache, 'archive-'))
  const pending = join(staging, `${name}.zip`)
  try {
    // Windows tar 的 -T 清单依赖本机编码。让 tar 直接遍历临时目录，兼容中文和大量文件。
    for (const path of files) {
      const dest = safePath(meta, path)
      const source = safePath(root, path)
      mkdirSync(dirname(dest), { recursive: true })
      try {
        linkSync(source, dest)
      }
      catch {
        copyFileSync(source, dest)
      }
    }
    const tar = process.platform === 'win32'
      ? 'tar.exe'
      : 'bsdtar'
    execFileSync(tar, [
      '-acf',
      pending,
      '--options',
      'zip:hdrcharset=UTF-8',
      '.',
    ], { cwd: meta, stdio: 'inherit' })
    verifyArchive(pending, sums, cache, tar)
    const digest = fileHash(pending)
    writeText(`${pending}.sha256`, `${digest}  ${name}.zip\n`)
    mkdirSync(workspace.record(entry, 'exports'), { recursive: true })
    assert(!existsSync(out), '备份目录已存在')
    renameSync(staging, out)
    console.log(`${zip}\n已解压校验 ${files.length + 3} 份文件 · ${statSync(zip).size} bytes\nSHA-256 ${digest}`)
  }
  finally {
    rmSync(meta, { recursive: true, force: true })
    rmSync(staging, { recursive: true, force: true })
  }
}
