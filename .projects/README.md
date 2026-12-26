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

## 本地制作和备份

所有项目共用 `pnpm videos`，项目路径作为参数传入。新项目按需在自己的 `scenes/` 放入口，根目录无需登记新命令。

| 命令 | 作用 |
| --- | --- |
| `pnpm videos render <项目路径> [参数]` | 执行 `scenes/render.ts`，兼容已有的 `scenes/index.ts` |
| `pnpm videos assemble <项目路径>` | 执行 `scenes/assemble.ts` 合成本地预览 |
| `pnpm videos cover <项目路径>` | 执行 `scenes/cover.ts` 生成封面 |
| `pnpm videos backup <项目路径>` | 将 ZIP 和对应的 .sha256 写入该项目的 `exports/`，由本人上传飞牛 NAS |

备份使用 Windows 自带的 tar.exe，其他平台需要 bsdtar。打包本机项目素材、项目及所属系列记忆、创作文档与记录、源码和依赖清单、预览目录里的常用媒体和时间轴。排除缓存、历史备份和其他项目。仅在花生的素材保留引用。解压到新目录后，先阅读 RESTORE.md，按 SHA256SUMS.txt 校验。根索引是单项目快照，避免覆盖工作区总索引。

## 常用操作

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

## Git 与验证

在其他设备克隆仓库后，先用 `show` 查看记录，再登录同一花生账号并执行 `sync`。不要清空整个 `.projects`。本目录内的工具和项目记录随 Git 保存。

- 协作前检查工作区和远端分支。完成一轮创作后查看 `git status`、`git diff` 与暂存区，核对文稿、文件名和 ID 可否分享，再按授权提交和推送。
- `.gitignore` 按路径放行记忆、指定记录和工具。禁止强行添加素材、原始 API 响应、登录信息和导出文件。建议使用私有仓库。
- 运行 `pnpm check` 验证工具。测试使用隔离目录和模拟的花生响应，不上传文件。
