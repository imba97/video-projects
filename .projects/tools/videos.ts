import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import process from 'node:process'
import { pathToFileURL } from 'node:url'
import { Command, Option } from 'commander'
import { backup } from './backup.ts'
import { registerDistribution } from './distribution/index.ts'
import { hs } from './huasheng.ts'
import { library } from './library.ts'
import { Materials } from './materials.ts'
import { show, status, sync, syncOne } from './projects.ts'
import { link, send } from './transfer.ts'
import { versions } from './versions.ts'
import { registerVoice } from './voice/commands.ts'
import { Workspace } from './workspace.ts'

const workspace = new Workspace(resolve(import.meta.dirname, '../..'))
const cli = new Command().name('pnpm videos').description('花生视频项目和素材记录。路径相对 projects/，也可带 projects/ 前缀。')

registerVoice(cli)
registerDistribution(cli, workspace)

cli.command('status')
  .description('只读盘点花生项目和素材，显示未关联项目')
  .action(() => status(workspace, hs))

cli.command('library [query]')
  .description('按名称、别名、用途或 ID 查找公共素材')
  .option('--sync', '从花生更新本地公共素材索引')
  .action((query, options) => library(workspace, query, options.sync ? hs : undefined))

cli.command('show <path>')
  .description('离线查看一个项目的本机文件、云端 ID 和分镜引用')
  .action(path => show(workspace, workspace.get(path)))

cli.command('init <path>')
  .description('登记本地项目，按需建立系列和记忆')
  .option('--name <name>', '显示名，默认使用目录名')
  .option('--alias <alias>', '常用别名')
  .action((path, options) => syncOne(workspace, workspace.init(path, options.name, options.alias)))

cli.command('scan [path]')
  .description('离线盘点本地素材，省略目录时处理全部项目')
  .action(path => sync(workspace, path))

cli.command('sync [path]')
  .description('扫描素材并拉取已关联项目快照，省略目录时处理全部项目')
  .option('--pid <pid>', '关联现有花生项目，需要指定目录')
  .action((path, options) => sync(workspace, path, hs, options.pid))

function materials(path: string) {
  const entry = workspace.get(path)
  workspace.memory(entry)
  return new Materials(workspace, entry)
}

cli.command('link <path> <id>')
  .description('登记已有素材 ID，不上传')
  .addOption(new Option('--source <source>', '来源').choices(['library', 'upload', 'flow']).default('library'))
  .option('--file <file>', '项目内素材相对路径')
  .option('--clip <clip>', '实际使用该素材的稳定分镜 ID')
  .action((path, id, options) => link(hs, materials(path), workspace.get(path).pid, id, options))

cli.command('quote <path> <file>')
  .description('只查询指定文件入库价格')
  .option('--folder <folder>', '花生素材库文件夹 ID')
  .action((path, file, options) => send(hs, materials(path), file, options.folder))

cli.command('upload <path> <file>')
  .description('核价并上传一个文件')
  .option('--folder <folder>', '花生素材库文件夹 ID')
  .requiredOption('--approve-credits <amount>', '同意的确切积分数')
  .action((path, file, options) => {
    if (!/^\d+$/.test(options.approveCredits))
      throw new Error('请填写非负整数积分')
    send(hs, materials(path), file, options.folder, Number(options.approveCredits))
  })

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
