import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import process from 'node:process'
import { pathToFileURL } from 'node:url'
import { Command, Option } from 'commander'
import { backup } from './backup.ts'
import { registerDistribution } from './distribution/index.ts'
import { scan, show, status } from './projects.ts'
import { versions } from './versions.ts'
import { registerVoice } from './voice/commands.ts'
import { Workspace } from './workspace.ts'

const workspace = new Workspace(resolve(import.meta.dirname, '../..'))
const cli = new Command().name('pnpm videos').description('本地视频项目、素材和 ZIP 备份。路径相对 projects/，也可带 projects/ 前缀。')

registerVoice(cli)
registerDistribution(cli, workspace)

cli.command('status')
  .description('查看本地项目进度和未登记目录')
  .action(() => status(workspace))

cli.command('show <path>')
  .description('查看项目进度和本地素材')
  .action(path => show(workspace, workspace.get(path)))

cli.command('init <path>')
  .description('登记本地项目，按需建立系列和记忆')
  .option('--name <name>', '显示名，默认使用目录名')
  .option('--alias <alias>', '常用别名')
  .action((path, options) => scan(workspace, workspace.init(path, options.name, options.alias).path))

cli.command('scan [path]')
  .description('离线盘点本地素材，省略目录时处理全部项目')
  .action(path => scan(workspace, path))

cli.command('versions <path> [file]')
  .description('查看本地 MP4 或按文件内容标记已审和定稿版本')
  .addOption(new Option('--mark <state>', '人工审片后标记').choices(['reviewed', 'final']))
  .action((path, file, options) => { versions(workspace, workspace.get(path), file, options.mark) })

cli.command('backup <path>')
  .description('在项目的 exports 中生成本地 ZIP 和校验文件')
  .action(path => backup(workspace, workspace.get(path)))

cli.command('cast <path> <name>')
  .description('从 .cache/recordings 核对并收录 asciinema 终端回放')
  .option('--approve <sha256>', '收录已经检查过的回放校样')
  .action(async (path, name, options) => {
    const { importCast } = await import('./render/studio/cast.ts')
    await importCast(workspace, workspace.get(path), name, options.approve)
  })

cli.enablePositionalOptions()
const actions = {
  timeline: '核对字幕锚点和镜头帧数',
  preview: '生成离线交互预览',
  render: '渲染分镜',
  assemble: '合成本地视频',
  cover: '生成封面',
}
for (const [action, description] of Object.entries(actions)) {
  cli.command(`${action} <path> [args...]`)
    .description(description)
    .passThroughOptions()
    .action(async (path, args: string[]) => {
      const entry = workspace.get(path)
      workspace.memory(entry)
      const enabled = existsSync(workspace.record(entry, 'scenes/studio.ts'))
      if (action !== 'cover' && enabled) {
        const { studio } = await import('./render/studio/commands.ts')
        return studio(action, workspace, entry, args)
      }
      if (['timeline', 'preview'].includes(action))
        throw new Error(`${entry.name} 尚未启用新框架，详见 .projects/README.md 的 scenes/studio.ts 约定`)
      let script = workspace.record(entry, `scenes/${action}.ts`)
      if (action === 'render' && !existsSync(script))
        script = workspace.record(entry, 'scenes/index.ts')
      if (!existsSync(script))
        throw new Error(`${entry.name} 尚无${description}入口，请检查 scenes/${action}.ts`)
      process.argv = [process.execPath, script, ...args]
      await import(pathToFileURL(script).href)
    })
}

cli.parseAsync().catch((error) => {
  console.error('操作中止：', error instanceof Error
    ? error.message
    : String(error))
  process.exitCode = 1
})
