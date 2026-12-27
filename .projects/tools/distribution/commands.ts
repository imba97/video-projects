import type { Command } from 'commander'
import type { Workspace } from '../workspace.ts'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { edit } from './edit.ts'
import { check, job } from './job.ts'
import { draft, publish, status, upload } from './publish.ts'
import { adapters, platform, publishingPlatform } from './registry.ts'
import { stage } from './stage.ts'
import { context, sessionVariable } from './utils/session.ts'

function output(value: unknown) {
  console.log(JSON.stringify(value))
}

export function registerDistribution(cli: Command, workspace: Workspace) {
  const dist = cli.command('dist').description('通过平台 HTTP API 分发视频，标准输出为 JSON，授权引导除外')
  const accountOption = (command: Command) => command.option('-a, --account <name>', '授权账号别名', 'default')
  accountOption(dist.command('login <platform>').description('用手机扫码登录，保存本机 Web 会话'))
    .option('--qr-file', '仅 B 站，在私有缓存中显示临时二维码文件，结束后移除')
    .action(async (id, options) => {
      const adapter = platform(id)
      await adapter.login(context(workspace, adapter, options.account), options.qrFile)
    })
  accountOption(dist.command('accounts').description('核对扫码会话对应的账号'))
    .option('-p, --platform <platform>', '只核对一个平台')
    .action(async ({ platform: id, account }) => {
      const result = []
      for (const adapter of id
        ? [
            platform(id),
          ]
        : adapters) {
        const ctx = context(workspace, adapter, account)
        if (!id && !ctx.env[sessionVariable(adapter.id, account)] && (ctx.env.CI || !existsSync(ctx.file)))
          continue
        result.push({
          platform: adapter.id,
          account,
          ...await adapter.account(ctx),
        })
      }
      assert(result.length, '没有可用的账号配置，请先扫码或在 CI 注入会话')
      output(result)
    })
  accountOption(dist.command('works <platform>').description('只读查询一页作品，使用 nextCursor 翻页'))
    .option('--count <number>', '每页作品数', '12')
    .option('--cursor <number>', '上一页返回的游标', '0')
    .action(async (id, options) => {
      const adapter = platform(id)
      assert(adapter.works, '当前平台不支持作品列表')
      output(await adapter.works(context(workspace, adapter, options.account), Number(options.count), options.cursor))
    })
  accountOption(dist.command('categories <platform>').description('查询可选二级分区'))
    .action(async (id, options) => {
      const adapter = platform(id)
      assert(adapter.categories, '当前平台不支持查询分区')
      output(await adapter.categories(context(workspace, adapter, options.account)))
    })

  const project = (name: string, description: string) => dist.command(`${name} <path>`)
    .description(description)
    .option('-p, --platform <platform>', '平台', 'bilibili')
    .option('-a, --account <name>', '覆盖项目的账号别名')
  const target = (path: string, options: { platform: string, account?: string }) =>
    job(workspace, workspace.get(path), publishingPlatform(options.platform), options.account)
  const management = (path: string, options: { platform: string, account?: string }) => {
    const adapter = platform(options.platform)
    assert('upload' in adapter, `${adapter.name}暂不支持云端存草稿或编辑`)
    return job(workspace, workspace.get(path), adapter, options.account)
  }
  project('check', '离线检查定稿、封面及公开文案')
    .option('--preview <file>', '改为检查 previews/local 下指定的 MP4')
    .action(async (path, options) => output(await check(job(workspace, workspace.get(path), platform(options.platform), options.account), options.preview)))
  project('upload', '上传素材，保存私有回执后退出')
    .option('--preview <file>', '仅试传 previews/local 下指定的 MP4 和封面，不能直接发布')
    .option('--replace', '替换已有待投稿记录，重新上传')
    .action(async (path, options) => {
      const adapter = platform(options.platform)
      const entry = workspace.get(path)
      output('stage' in adapter
        ? await stage(job(workspace, entry, adapter, options.account), options.replace, options.preview)
        : await upload(job(workspace, entry, adapter, options.account), options.replace, options.preview))
    })
  project('draft', '复用上传回执保存平台草稿，回查内容，不投稿')
    .option('--preview <file>', '使用已试传的 MP4 和封面')
    .action(async (path, options) => output(await draft(management(path, options), options.preview)))
  project('publish', '使用已核对的上传回执投稿')
    .requiredOption('--confirm <hash>', '经确认的 upload 输出 confirm')
    .action(async (path, options) => output(await publish(target(path, options), options.confirm)))
  project('edit', '预览线上稿件差异，带确认值时才修改')
    .option('--id <id>', '作品编号，默认最近一次投稿')
    .option('--fields <names>', '逗号分隔，支持 title,description,tags,cover,category,noReprint', 'title,description')
    .option('--confirm <hash>', '已核对的编辑预览 confirm')
    .action(async (path, options) => output(await edit(management(path, options), options.fields.split(','), options.id, options.confirm)))
  project('status', '查询最近一条投稿或指定作品')
    .option('--id <id>', '作品编号，例如 BV 号')
    .option('--link', '人工核对后补登最近一次缺号的投稿')
    .action(async (path, options) => output(await status(target(path, options), options.id, options.link)))
}
