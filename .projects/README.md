# 视频项目记录

在工作区根目录与 AI 对话即可。总索引在 [AGENTS.md](../AGENTS.md)，每个项目和系列各有一份创作记忆。

## 目录对应关系

独立项目和系列统一放在 `projects/`。在总索引中写完整路径，运行 `pnpm videos` 时可以省略开头的 `projects/`。同一项目的记录按相同层级放在 `.projects/`。

| 命令中的项目相对目录 | 创作记忆和本地素材 | 文稿、源码和预览 |
| --- | --- | --- |
| `flash-debug` | [projects/flash-debug/](../projects/flash-debug/AGENTS.md) | [.projects/flash-debug/](flash-debug/分镜.md) |
| `城市漫游/第一集` | `projects/城市漫游/第一集/` | `.projects/城市漫游/第一集/` |

旧设备拉取迁移提交后，Git 只会移动受跟踪的记忆文件。请将原目录内自存的媒体按原层级移入对应的 `projects/` 子目录，先核对同名文件，再运行 `pnpm videos scan flash-debug`。素材清单的路径相对项目本身，无需重建关联。

## 保存与恢复

| 内容 | 保存位置 | 换电脑后如何找回 |
| --- | --- | --- |
| 项目名、别名、约定、决定 | 根目录和各级 `AGENTS.md` | Git |
| 文稿、项目状态、标准版分镜、素材关联 | `.projects/<项目相对目录>/` | Git，登录花生后可更新 |
| 公共素材文件夹、素材 ID、用途与别名 | [library/index.json](library/index.json) | Git 可离线检索，花生保存媒体 |
| 用于创作的图片和视频 | 花生素材库或具体项目 | 登录同一账号，按项目号和素材 ID 查找 |
| 原片、录音、工程、定稿成片 | 自己的备份盘或独立存储 | 从备份恢复，Git 不含媒体 |
| 文件扫描缓存、预览、临时导出 | 各项目记录下的 `.cache/`、`previews/`、`exports/` | 需要时重新生成 |

Git 不会恢复媒体文件。花生的素材库、编辑时的上传和 Flow 附件彼此有区别。现有 CLI 未提供完整工程打包还原命令，不能保证每个上传文件都能按原始字节取回。重要素材保留独立备份。

## 视频分发

分发走 HTTP API，使用 Node.js 24+、pnpm、Sharp 和 FFprobe。B 站支持原创稿件，抖音支持登录、账号和作品查询、素材上传、本地表单预览和确认投稿。只在本机扫码登录抖音时需要 Chrome 或 Edge。以下命令在仓库根目录执行，项目路径也可用 `系列/单集`。

### 抖音扫码登录、查询与投稿

1. 在可信设备执行 `pnpm videos dist login douyin`，在新开的抖音创作者中心窗口用抖音 App 扫码确认。窗口使用独立的临时浏览器环境，关闭可取消，五分钟超时。账号核对成功后自动关闭。同一别名不能切换到其他账号。
2. 用 `pnpm videos dist accounts -p douyin` 核对账号。省略平台时查询该别名已配置的所有平台。
3. 用 `pnpm videos dist works douyin --count 3` 查询一页作品。默认每页 12 条。下一页传入 `--cursor <nextCursor>`，返回 null 表示已到末页。作品 ID 和游标都按字符串处理。
4. 会话仅保存在 `.projects/library/.cache/distribution/douyin/<账号别名>/web-session.json`。该文件可用于登录，禁止打印、分享或提交。CI 通过受保护的 `DOUYIN_SESSION` 注入该 JSON，多账号的变量命名与 B 站一致。查询不会启动浏览器。登录失效时回到可信设备重新扫码。

试传读取单集的 `投稿.md` 和 [distribution.json 示例](video-workflow/01-intro/distribution.json) 中的 `platforms.douyin`。本工具预检标题最多 30 字、简介含话题最多 1000 字、话题最多 5 个，不带空格和 #。作者声明可设 `options.declaration` 为 `aigc`。如有抖音合集，`options.mixId` 填该平台的数字字符串。

1. 本地检查用 `pnpm videos dist check video-workflow/01-intro -p douyin --preview video-workflow-01.mp4`。文件名相对单集的 `previews/local/`。省略 `--preview 文件名` 时读取定稿。
2. 确认后把 `check` 换成 `upload`，真实上传封面和视频并检查转码结果。按账号和文件哈希分别复用回执。修改文案后重跑可刷新表单。确认回执失效后才用 `--replace` 重传两份素材。
3. 打开命令返回的 `preview.html` 查看本地源文件、文案和选项。该页、`form.json` 和回执仅放在单集的 `.cache/distribution/douyin/<账号别名>/`。试传不产生确认值，也不存云端草稿。
4. 定稿后执行 `pnpm videos dist upload <项目> -p douyin`，复用相同文件的回执。核对本地预览，文案修改后重跑会更新 `pending.json` 和确认值。CI 须保护待投稿记录，单独审批确认值，不能将上传结果自动传给发布步骤。
5. 仅在用户明确同意公开投稿后执行 `pnpm videos dist publish <项目> -p douyin --confirm <确认值>`。提交单条公开作品，不定时。接口只做过模拟验证，首次实发需核对平台是否要求额外验证。
6. `pnpm videos dist status <项目> -p douyin` 最多核对最近 5 页作品，`submitted` 仅代表已提交。缺少回执时停止重投，在创作者中心核实后才用 `status` 加 `--id <作品编号> --link` 补登。

抖音草稿的适用范围

- [创作者中心上传页](https://creator.douyin.com/creator-micro/content/upload)的普通视频「暂存离开」保存在当前浏览器的本地存储，换设备或从 CI 上传无法在该页恢复。长文章走单独的云端草稿流程。
- 合集和短剧的批量预上传另有云端队列，需账号具备 `multi_video_upload` 权限并指定目标合集或短剧。开通合集管理不代表有批量上传权限。普通视频仍使用本地预览，不调用长文章接口或用定时、私密发布代替草稿。

### B 站扫码登录

分发直接调用 B 站 Web API，无需申请应用。网页端接口可能随平台更新而变化。若要求额外验证，请本人在官方客户端处理后再核对账号。

1. 在可信设备执行 `pnpm videos dist login bilibili`，用哔哩哔哩 App 扫终端二维码并确认。若终端显示不全，可加 `--qr-file`，打开打印出的临时图片，命令正常结束后自动移除。二维码过期可重新运行。
2. 用 `pnpm videos dist accounts` 核对 UID 和昵称，用 `pnpm videos dist categories bilibili` 查询二级分区。默认账号别名为 `default`。另一账号在登录和各操作中均加 `--account second`。同一别名拒绝覆盖为另一 UID。
3. 会话在 `.projects/library/.cache/distribution/bilibili/<账号别名>/web-session.json`，只含扫码时取得的必要 Cookie。会话可用于操作账号，不要分享文件或截图，不上传至普通工件、Git 或备份。
4. CI 使用 `CI=true`，将该文件的 JSON 内容作为受保护的 Secret 注入 `BILIBILI_SESSION`。指定 `--account second` 时改用 `BILIBILI_SESSION_SECOND`。别名转大写，短横线编码为 `_0`，下划线编码为 `_1`。CI 不读取本机文件或 .env，不会等待扫码。会话失效时在可信设备重新扫码并更新 Secret。
5. 本机也能通过环境变量或 .env 提供会话，优先于缓存。需要重新扫码时先移除对应变量。旧浏览器配置不会被读取。

### B 站准备稿件

1. 在 `previews/local/` 审片，用 `pnpm videos versions hobo 成片.mp4 --mark reviewed` 标记后再用同一文件执行 `--mark final`。上传时复算定稿和封面哈希。
2. 参考 [Hobo 投稿资料](hobo/投稿.md)。在 `投稿.md` 首个二级标题前填写一个 `[封面](相对路径)`，指向项目素材目录的 16:9 JPG 或 PNG，最低 960×600，最大 5 MB。只读取 `## 标题`、`## 简介`、`## 标签`，标签可用顿号、逗号或换行分隔。章节、置顶评论和私人备注不自动上传。
3. 在同级 `distribution.json` 填写二级分区的数字 ID 或唯一全名。以下 ID 仅作示例。可按平台覆盖标题、简介和标签。工具按标题最多 80 字、简介最多 2000 字、1 到 10 个标签预检。超限时主动改稿，工具不会自动截断。

```json
{
  "platforms": {
    "bilibili": {
      "account": "default",
      "options": { "category": 231, "original": true, "noReprint": true }
    }
  },
  "history": []
}
```

### B 站上传、存草稿、发布和编辑

系列可在 `.projects/<系列>/distribution.json` 的 `platforms.bilibili.options` 记录共用的创作声明 `creationStatementId` 和合集 `seasonId`，均填数字 ID。同一账号别名下各期自动继承，单集参数优先。标题、简介、标签和投稿历史由单集独立维护。参考[视频工作流迭代的系列配置](video-workflow/distribution.json)。

如需在定稿前试传，先用 `pnpm videos dist check hobo --preview hobo-full-v1.mp4` 核对，再将 `check` 换成 `upload`。文件名取自本项目的 `previews/local/`。这会真实上传视频和封面，记录保存在私有缓存 `trial.json`。试传不建草稿、不产生发布确认值、不改审片状态。定稿后正常执行 `upload`，账号、视频、封面和分区都相同时可复用试传素材。若平台已清理文件，请核实后用 `--replace` 重新上传。

要在 [B 站草稿箱](https://member.bilibili.com/platform/upload-manager/article?group=draft)检查试传结果，执行 `pnpm videos dist draft hobo --preview hobo-full-v1.mp4`。定稿上传后可用 `pnpm videos dist draft hobo`。命令复用对应版本的上传回执，核对账号、素材和分区，保存后回查草稿。已有相同视频时只核对，不覆盖网页上的编辑。同名冲突、旧回执缺少 CID 或结果不明时先检查创作中心。存草稿不送审、不定时、不发布。后续通过 CLI 投稿仍以本地文案和上传回执为准，请先核对网页上的改动。

```sh
pnpm videos dist check hobo
pnpm videos dist upload hobo
pnpm videos dist publish hobo --confirm "$APPROVED_UPLOAD_HASH"
pnpm videos dist status hobo
pnpm videos dist edit hobo --fields title,description
pnpm videos dist edit hobo --fields title,description --confirm "$APPROVED_EDIT_HASH"
```

- `check` 只做本地检查。`upload` 真实上传封面和视频，按 B 站返回的分片大小上传到 UPOS，全部成功才合片，输出 JSON 后退出。再次执行复用同一份待投稿记录。仅在确认上传记录过期或需要替换时加 `--replace`。
- `publish` 使用本次 upload 的 `confirm` 值。收到 BV 号表示已提交。用 `status` 回查审核状态，可加 `--id BV号`。若提交后回执丢失，先核对创作中心，确认对应稿件后用 `status hobo --id BV号 --link` 补登最近一次缺号记录。
- `edit` 默认预览最近一次投稿，也可以加 `--id BV号`。默认字段为 `title,description`，还支持 `tags,category,noReprint,cover`。先看 before/after，再将本次 confirm 传给相同命令。只有选了 cover 才会读封面，确认后才上传。修改时重新检查线上值，保留其他字段。编辑保留视频分 P，修改简介时按纯文本覆盖，请先核对原有富文本。提交后用 status 复核。

### CI 任务交接

- 使用 `pnpm install --frozen-lockfile`，以 `pnpm --silent videos dist ...` 执行分发命令并解析标准输出的 JSON。错误会返回非零退出码。授权引导只在本机执行。
- 上传任务需恢复定稿文件、`versions.json`、封面和项目记录。将 `.projects/<项目>/.cache/distribution/bilibili/<账号>/pending.json` 放在限权的临时存储中，包含已上传的视频文件标识和封面地址，禁止公开归档、打印或提交。只传递该文件，不复制整个缓存。
- 发布任务使用同一版项目记录和待投稿文件。在 CI 中如果没有恢复 `versions.json`，无需下载视频和封面。若有该文件，工具将再次检查本地定稿和封面。编辑任务也无需视频。
- 将发布与修改放在受保护的审批阶段，核对账号、内容、确认值。不要将上一步输出直接作为发布授权。避免在未受信任的分支或合并请求中注入凭据。
- 同一账号的写入任务串行执行。跨机器的任务须在运行前恢复最新 `distribution.json` 并在成功或失败时持久化更新。本机锁不跨 CI 节点。出现未知回执时先核实，禁止自动重投。

### 新增平台

在 [adapters](tools/distribution/adapters/) 内按平台建目录，实现 [DistributionAdapter](tools/distribution/types.ts)，按能力分文件，由平台 `index.ts` 组合。在 [adapters/index.ts](tools/distribution/adapters/index.ts) 导出并加入 [registry.ts](tools/distribution/registry.ts)。通过上下文注入 HTTP 请求函数，测试用本地响应覆盖网络交互。

## 本地制作和备份

所有项目共用 `pnpm videos`，项目路径作为参数传入。新项目按需在自己的 `scenes/` 放入口，根目录无需登记新命令。

| 命令 | 作用 |
| --- | --- |
| `pnpm videos render <项目路径> [参数]` | 已有项目执行 `scenes/render.ts` 或 `scenes/index.ts`，启用框架后按镜缓存 |
| `pnpm videos assemble <项目路径>` | 已有项目执行 `scenes/assemble.ts`，启用框架后先补齐缺失和变更的镜头再合成 |
| `pnpm videos cover <项目路径>` | 执行 `scenes/cover.ts` 生成封面 |
| `pnpm videos versions <项目路径> [文件名] [--mark 状态]` | 列出本地版本。人工审片后标记 reviewed，选定同一份已审文件后再标记 final |
| `pnpm videos backup <项目路径>` | 将 ZIP 和对应的 .sha256 写入该项目的 `exports/`，由本人上传飞牛 NAS |

旧项目不会自动补写历史审片状态，未标记时应查本期记忆。文件名相对 `previews/local/`，例如 `pnpm videos versions hobo hobo-full-v1.mp4 --mark reviewed`。标记保存在同目录的 versions.json，随备份归档。文件内容变化后旧标记失效，定稿不会自动发布。新合成使用独立文件名。

扫描与同步先准备整批记录，遇到冲突中止，写入报错时逆序回滚。可重建缓存不参与回滚。避免同时写入或强制退出进程。

备份先在本机临时解压，逐个核对摘要后才移到导出目录。需为压缩包和解压后的文件留出空间。备份使用 Windows 自带的 tar.exe，其他平台需要 bsdtar。打包本机项目素材、项目及所属系列记忆、创作文档与记录、源码和依赖清单、预览目录里的常用媒体和时间轴。排除缓存、历史备份和其他项目。仅在花生的素材保留引用。解压到新目录后，先阅读 RESTORE.md，按 SHA256SUMS.txt 校验。根索引是单项目快照，避免覆盖工作区总索引。

## 本地分镜框架

在已登记项目的 `.projects/<项目路径>/scenes/` 新建 `studio.ts` 即可启用。配置会接管该项目的 timeline、preview、render 和 assemble，保留独立封面入口。旧项目无需迁移。首次使用先验证一个短段落的画面、音色、字幕位置和转场，再按实际结果决定是否扩大范围。

### 按字幕编排

将完整配音和 UTF-8 SRT 放在项目记录的 `previews/voice/`。配置中的语音和字幕路径相对此处，图片相对 `projects/<项目路径>/`。示例的导入路径适用于独立项目，系列中的单集再向上一级。

```ts
// scenes/studio.ts
import type { Film } from '../../tools/render/components/index.ts'

export default {
  voice: 'voice.m4a',
  subtitles: 'voice.srt',
  scenes: [
    { id: 'intro', entry: 'link.ts', start: 0, actions: { send: 0.3 } },
    {
      id: 'connect', entry: 'link.ts', start: { cue: '建立连接' },
      actions: { send: { cue: '发出请求', offset: -0.15 } },
    },
  ],
} satisfies Film
```

`start` 为整片秒数或字幕锚点，首镜从 0 开始。镜尾取下一镜入点，片尾取音轨时长。动作的数字时间相对本镜起点。锚点以整条字幕为单位，支持编号、关键词、重复时的 `occurrence`（从 1 开始）、`edge: 'end'` 和秒数偏移。更新配音和字幕后重新核对锚点及实际发音。镜号用英文字母、数字、下划线或连字符。

```ts
// scenes/link.ts
import type { Draw } from '../../tools/render/components/index.ts'
import { connection, device, label, theme } from '../../tools/render/components/index.ts'

const draw: Draw = (c, state) => {
  const p = (state.time - state.actions.send) / 1.2
  if (p >= 0)
    connection(c, { x: 620, y: 490 }, { x: 1300, y: 490 }, p)
  device(c, { x: 150, y: 280, w: 470, h: 480 }, 'laptop', () => {
    label(c, '本机', { x: 385, y: 490 }, theme.paper, 56)
  })
  device(c, { x: 1300, y: 280, w: 420, h: 420 }, 'server', () => {})
}
export default draw
```

新框架合成时同时生成同名 `-review.jpg`。默认每镜取中间帧。可在 `studio.ts` 的整片配置里加 `review: { intro: ['send'] }`，改取该镜头的指定动作帧。多个动作按时间排序，同一帧只保留一次，其他镜头仍取中间帧。Hobo 沿用已有的人工选点，复用同一套总览输出逻辑。

画面入口使用同步的 Canvas 2D 函数。画布始终按 1920 × 1080 排版，下方留约 200 像素给自动绘制的字幕。使用 `state.time`、`progress`、`actions` 驱动动画，避免用系统时间或依赖上一帧状态。可复用 Motion Canvas 的缓动函数。已有 `makeScene2D` 项目仍用原渲染入口。

- 公共组件见 [components](tools/render/components/index.ts)。提供终端、代码高亮、浏览器、设备、连接、标注、字幕、淡入和擦除。代码通过 `highlight(source, language)` 预先分词，逐帧调用 `codeBlock`。高亮行号从 1 开始。通过主题参数适配当期视觉。
- 每镜可用 `props` 传入 JSON 数据。配置 `assets: { logo: '图片/logo.png' }` 后从 `state.images.logo` 读取已解码图片。支持 PNG、JPG 和 WebP。不可提交图片或把本机私有路径写死到源码。

### 审看与渲染

| 命令 | 结果 |
| --- | --- |
| `pnpm videos timeline <项目路径>` | 检查时间、素材、字幕和镜头入口，输出帧表 |
| `pnpm videos preview <项目路径>` | 在本地缓存生成包含声音和画面的离线 HTML。打开后可播放、暂停、逐帧或跳到指定镜头。修改代码后重新生成并刷新 |
| `pnpm videos render <项目路径> --shot intro,connect` | 只编码指定镜头，省略选镜参数时处理全部 |
| `pnpm videos assemble <项目路径>` | 校验缓存，补绘缺失部分，直接拼接 H.264 画面，整条音轨编码一次，完整解码检查后写入 `previews/local/` |

默认 1080p、30 fps，正式画面通过 PNG 二进制帧送入 FFmpeg。上述命令加 `--draft` 可使用 720p、15 fps，草稿及其合成只进入 `.cache/studio/draft/`。正式镜头缓存位于 `.cache/studio/final/`。离线预览内含私人音频与画面，只在本机审看。

用 `render` 或 `assemble` 的 `--jobs auto` 按可用 CPU 和空闲内存选择并发数，默认最多两路。可指定 1 到 4 作为上限，显存紧张时用 `--jobs 1`。失败时停止领取新镜头，等待在途编码完成。单独渲染 `--shot` 仍按全片计算切点，只构建所选镜头的入口与素材。离线预览按内容复用图片，解码当前镜并预取下一镜。

按每镜打包结果、绘制引擎、展开后的镜内数据与素材、编码配置和档位判断是否复用，再核对文件哈希。替换音轨时重新合成，只有影响画面的改动需要重绘。自动计入实际浏览器版本及常用系统字体目录的文件元数据。使用额外字体目录或外部绘图资源时调整 `studio.ts` 中的 `revision`，或给 render、assemble 加 `--force`。解码成功后仍须人工审片。

### asciinema 终端回放

换机后运行[工具初始化](../.agents/skills/tool-setup/SKILL.md)即可配置录制器。用 `pnpm tools:check` 检查安装。Windows 下检查默认 WSL 发行版，也可在 PowerShell 中设置 `$env:VIDEOS_WSL_DISTRO = '发行版名称'` 指定其他录制环境。Linux 和 macOS 直接检查本机。仅导入已有录制时无需安装录制器。

1. 在隔离的 Linux 或 WSL 终端用 `asciinema rec demo.cast` 录制。使用测试身份和示例仓库。将文件放到项目记录下的 `.cache/recordings/demo.cast`。已有 asciicast v2/v3 文件可直接导入。
2. 可在同目录放 `demo.edit.json`，例如 `{"from":2,"to":18,"idle":1.5,"mask":["示例用户名"]}`。时间单位为秒，按原始时间先截取再压缩等待。只保留屏幕文本，支持 ANSI 光标移动和覆盖，颜色统一由组件决定。
3. 运行 `pnpm videos cast <项目路径> demo`，检查本机 `demo.review.json` 中的每个状态。输入事件和录制头会丢弃，输出仍可能含有输入回显、尚未打完的敏感词和被换行拆开的路径。替换词只能处理完整匹配，发现问题先重新处理或重录。
4. 核对后再次运行相同命令并加 `--approve <校样哈希>`。只有这份已确认的回放数据进入 `previews/terminal/demo.json` 和本地 ZIP。原始录制、脱敏词和校样均不进入 Git 或 ZIP。
5. 在镜头配置中增加 `terminal: { name: 'demo', at: 0.5, speed: 1.2 }`，`at` 可用字幕锚点。将 `state.lines` 交给 `terminal` 组件，标题标明实测环境和回放节选。为结果保留阅读时间。

## 常用操作

需要实测预览和编码时，运行 `pnpm exec esno .projects/tools/tests/render-smoke.ts`。该测试在临时目录中使用合成素材，验证单镜加载、预览跳转、并发、串行复用、合成及分镜总览，不使用花生或 Cinetic。`pnpm tools:check` 会校验本地 Cinetic Studio 固定版本的文件完整性。

换设备后可在本仓库调用 [工具初始化](../.agents/skills/tool-setup/SKILL.md)（`$tool-setup`）。用 `pnpm tools:check` 验证本机工具，加 `--cloud` 核对花生登录状态。

工具使用 Node.js 24 及以上版本和 pnpm。在根目录运行 `pnpm install` 安装依赖与提交钩子。运行 `pnpm videos --help` 查看命令，脚本由 esno 执行。云端功能需要安装[花生 CLI](https://github.com/huasheng-labs/huasheng-cli) 并通过 `hs auth login` 登录。工具优先检查用户目录下的 `.hs/bin`，也能从 PATH 找到 `hs`。

在工作区根目录运行，以下路径、名称和 ID 仅作示例。

```powershell
# 查云端项目、文件夹、素材库和编辑上传，核对待关联项目
pnpm videos status

# 先建本地记录。独立项目只写一个目录名，系列会随第一集建立
pnpm videos init "城市漫游/第一集" --name "清晨的西湖" --alias "西湖篇"

# 从 status 或花生网页核实 PID，再关联现有视频并拉取快照
pnpm videos sync "城市漫游/第一集" --pid 123456789012345

# 开工和收尾时更新记录。省略路径则核对所有已登记项目
pnpm videos sync "城市漫游/第一集"

# 离线扫描与查看。show 按素材显示本机文件、云端 ID、使用分镜
pnpm videos scan "城市漫游/第一集"
pnpm videos show "城市漫游/第一集"
```

- `init` 只建立本地记录。网页上新建的项目按明确 PID 关联，不按同名自动匹配。以项目为单位操作，系列本身没有 PID。
- `sync` 从花生读取，更新本地记录。不会提交文稿、创建视频、上传、删除或投稿。同步按命令触发，没有后台常驻进程。
- 本地草稿可选用 `文稿.md`，与远端的 `project.json` 快照分开。标准版另存 `clips.json`，Flow 就绪时保留时间线版本。快照省略媒体地址和正文中的网址。手工改动快照会触发冲突提醒，用 `git diff` 比对后把需要保留的内容整理进草稿。
- `materials.json` 记录相对路径、文件指纹、云端 ID 和已确认的分镜引用。首次扫描会读取媒体文件计算 SHA-256。相同内容的副本和改名记录在同一条目中，旧路径留作历史。云端或本地缺失都不会触发另一侧删除。

## 公共素材

`pnpm videos library` 离线列出公共分类及素材。可以加关键词，如 `pnpm videos library "水印"`。用 `pnpm videos library --sync` 按已登记的文件夹 ID 读取花生，更新本地索引。该命令不上传、移动或删除素材。

公共索引只记录可跨项目复用的条目。同步后按需填写素材的 `aliases`（别名数组）、`usage`（用途）和 `restrictions`（适用范围和限制）。再次同步保留这些说明，未找到的素材会标记为 `missing`。自定义公共分类需先核对名称和云端文件夹 ID，再登记到 `folders`。

## 登记素材

只要知道素材 ID，就能在没有本地大文件的情况下登记。用 `status` 区分 `library`（素材库）和 `upload`（编辑上传）。核实后才填写 `--file` 或 `--clip`。花生列出的备选素材不代表已在成片中使用。

```powershell
# 仅在 Git 中登记云端素材，或补上已核实的本机对应关系
pnpm videos link "城市漫游/第一集" 862
pnpm videos link "城市漫游/第一集" 862 --file "视频/湖面.mp4" --clip 123456789
pnpm videos link "城市漫游/第一集" 975 --source upload
```

标准版的分镜序号在剪辑后可能变化，引用用 `hs clip ls --pid 项目号 --json` 返回的 9 位 `clip_id`。Flow 附件不会自动入库，有可核对的数字附件 ID 时可用 `--source flow --file 文件相对路径` 手工登记，否则在项目记忆中描述附件用途。

## 上传到素材库

花生素材文件夹只有一层，可用“系列名 - 集名”或“系列名 - 公共素材”。跨集复用同一个素材 ID。只换单个标准版镜头时可按[官方素材说明](https://github.com/huasheng-labs/huasheng-cli/blob/main/docs/videos/materials.md)直接指定文件，无需整批入库。

```powershell
# 先估价。省略 --folder 时使用素材库顶层
pnpm videos quote "城市漫游/第一集" "视频/湖面.mp4" --folder 42

# 仅当用户明确同意文件、目标和报价后执行。下例假设批准了 6 积分
pnpm videos upload "城市漫游/第一集" "视频/湖面.mp4" --folder 42 --approve-credits 6
```

上传前会重新报价，费用有变化或报价不完整就停止。上传的文件可能还在分析，用 `sync` 核对就绪状态。遇到超时或不确定的结果，先用 `status` 核对，再用 `link` 补记已有 ID。

## 个人视频配音

新个人视频使用北京地域百炼 CosyVoice 3.5 Flash，复用尾音对照 4 号（C 组，参考录音 02「演示操作」）的本人音色。直接按 1.20 倍生成，单次调整用 `--rate`。原盲测 A 使用参考录音 01，仅保留作对照。

换机时按[工具初始化](../.agents/skills/tool-setup/SKILL.md#从-ix-env-恢复个人配音)确认个人 `default` profile，在根目录运行 `pnpm videos voice pull`，再运行 `pnpm videos voice check`。前者通过 ix env 从 `ai` 读取 `DASHSCOPE_API_KEY`，从 `video-projects` 读取 `COSYVOICE_VOICE_ID`。仅补齐根目录 `.env` 缺失的项，遇到冲突保持文件原样。不要将整个 `.env` 推送至任一分组或提交到视频仓库。

将一段已确认的纯口播放入 `.projects/<项目路径>/previews/voice/01.txt`。用 `pnpm videos voice speak .projects/<项目路径>/previews/voice/01.txt` 检查，核对范围和费用后加 `--confirm` 生成。只发送该段文字，换行会合并。WAV 与含字级时间戳的 JSON 写到同目录，重复请求复用缓存。字幕断句、专有名词和镜头时间按实际音频核对。

## 本地声音盲测

在仓库根目录运行 `pnpm videos voice check`。工作区为 `.projects/library/tmp/voice-blind-test/`，所有录音、音色 ID、评分与模型均留在视频仓库的 Git 之外。百炼盲测复用北京地域的 `DASHSCOPE_API_KEY`，不把密钥交给试听网页。

1. 手机录音放入 `inbox/`。先核对录音和停顿。用 `pnpm videos voice cut reference 录音.m4a 2 18` 提取一段独立的干净样本，另用 `pnpm videos voice cut human 录音.m4a 95 150` 提取真人对照。秒数仅作示例，按实际录音调整。保留原件。
2. 在 `private/` 下核对参考样本逐字稿 `reference.txt`、真人对照稿 `target.txt` 和同稿的花生配音 `baseline.wav`。本机 Qwen 按换行分段，云端合并为一段。真人对照音频 `human.wav` 仅用于本地播放。
3. `pnpm videos voice local` 从 `runtime/venv` 调用官方 qwen-tts，离线读取 `runtime/model` 中的 Qwen3-TTS-12Hz-0.6B-Base 和 speech_tokenizer。Windows 本机使用 Python 3.12、qwen-tts 0.1.1、PyTorch 和 torchaudio 2.8.0+cu128。换机需重新准备本机依赖与权重。
4. 核对样本、文稿和价格并获得授权后，运行 `pnpm videos voice cloud --confirm`。向百炼发送 `reference.wav` 和测试文字，依次生成 Qwen Audio 3.1 Plus、CosyVoice 3.5 Plus 和 Flash。可在 cloud 后指定单个模型 ID。复用音色与已完成的音频，异常中断前未收到创建结果时先查云端音色。按各模型实际时长校准语速，在 `private/rate.json` 按模型 ID 设定倍率，默认从 1.4 开始。
5. 核对完整度和节奏后用 `pnpm videos voice build` 生成独立的 `rounds/<轮次>/盲测.html`。统一响度并保留原始语速。每次重新随机排序，保留旧轮次。评分后导出 JSON，按轮次对应 `private/answers/` 的答案揭晓。

## Git 与验证

在其他设备克隆仓库后，先用 `show` 查看记录，再登录同一花生账号并执行 `sync`。不要清空整个 `.projects`。本目录内的工具和项目记录随 Git 保存。

- 协作前检查工作区和远端分支。完成一轮创作后查看 `git status`、`git diff` 与暂存区，核对文稿、文件名和 ID 可否分享，再按授权提交和推送。
- `.gitignore` 按路径放行记忆、指定记录和工具。禁止强行添加素材、原始 API 响应、登录信息和导出文件。建议使用私有仓库。
- 运行 `pnpm check` 验证工具。测试使用隔离目录和模拟的花生响应，不上传文件。
