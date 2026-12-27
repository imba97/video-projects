---
name: tool-setup
description: 初始化或检查本视频仓库的工具环境。适用于换电脑、克隆后恢复依赖、通过 ix env 恢复百炼配音配置、安装 asciinema 终端录制器或排查 Windows WSL、Linux、macOS 下的 Node.js、pnpm、esno、Sharp、FFmpeg、FFprobe、Chrome 和花生 CLI。用户说“工具初始化”或“同步开发工具”时使用。
---

# 工具初始化

在本仓库根目录工作。先检查，再补缺。只要求诊断时不安装或改配置。初始化时保留已可用的版本和用户的包管理习惯，不重置工作区或修改项目记忆。

## 恢复本机环境

1. 读取根目录的 `package.json`、`pnpm-workspace.yaml` 和 `AGENTS.md`，检查 Git、Node.js 和 pnpm 的版本。按 `engines.node` 选择兼容的 Node.js，优先复用本机版本管理器。按 `packageManager` 指定的版本使用 pnpm。缺少 pnpm 时可用现有 Corepack，或用 npm 安装该精确版本。
2. 在仓库根目录执行 `pnpm install --frozen-lockfile`，包含开发依赖和 prepare 钩子。Sharp、esno、TypeScript 和代码检查工具随锁文件安装。不要跨设备复制 node_modules。若锁文件与配置不一致，报告差异，保留锁文件。若 Sharp 无法加载，核对 Node 架构、平台原生可选依赖和 pnpm 构建策略，在当前平台重装依赖。
3. 运行 `ffmpeg -version` 和 `ffprobe -version`。两者齐全时保留现有安装。如果命令找不到，先查安装位置和 PATH。缺少时用设备现有包管理器安装包含两者的 FFmpeg 套件。Windows 可先用 `winget show --id Gyan.FFmpeg -e` 核实，再用 `winget install --id Gyan.FFmpeg -e` 安装。macOS 可用 `brew install ffmpeg`，Linux 可用发行版的 ffmpeg 包。刷新当前进程 PATH 并复查，保留其他路径。
4. 查找 `hs --version`，也检查 `HS_HOME` 或用户目录下的 `.hs/bin`。Windows 文件名为 `hs.exe`。如果已有安装可直接用完整路径。缺少时使用[花生官方 CLI 安装方式](https://github.com/huasheng-labs/huasheng-cli)，例如 `npm install -g @huasheng-labs/hs`。不从其他设备复制凭据。

## 从 ix env 恢复个人配音

完整初始化时恢复配音配置。仅诊断时只运行 `pnpm videos voice check`。配音使用已创建的 4 号音色，换机无需重新克隆或生成试音。

1. 检查 `ix --version` 和 `ix env list --profile default`。缺少 CLI 时安装 `npm install -g initx`，缺少环境插件时用 `ix plugin add env` 安装 `@initx-plugin/env`。确认个人 `default` 指向 GitHub 私有仓库 `imba97/env`，能列出 `ai` 和 `video-projects`。若未授权或仓库不匹配，保留本地配置，继续其他检查，提示用户在本机配置个人 profile。不要切到公司 profile 或在聊天里索要令牌。
2. 在本仓库根目录运行 `pnpm videos voice pull`。命令通过 `ix env` 从通用 `ai` 选取 `DASHSCOPE_API_KEY`，从项目专用 `video-projects` 选取 `COSYVOICE_VOICE_ID`，仅将这两项补入 Git 忽略的 `.env`。不要直接将整个 `ai` 分组拉到项目，不要打印分组 JSON、密钥或音色 ID。遇到同名值冲突时先核对，保留本机配置。
3. 用 `pnpm videos voice check` 检查模型、1.2 倍语速、音色和密钥的配置状态。此检查不验证百炼联网权限。历史盲测录音、评分、本地 Qwen 模型和缓存属于可选项，常规配音不需要恢复。

## 本地分镜工具

- 分镜组件、语法高亮、终端解析器、Motion Canvas、React 和 Remotion Player 随 pnpm 安装。保持 `remotion` 和 `@remotion/player` 的锁定版本一致。用 `pnpm check` 校验预览与编码入口能否打包到浏览器，不启动试片。
- 正式出片需要本机 Chrome。若未使用默认安装位置，设置 `CHROME_PATH` 指向浏览器程序。核对本期中英文字体及 FFmpeg 的 H.264、AAC 支持。换字体后让已有画面缓存失效。

## 恢复 Cinetic Studio

完整初始化时将 [Cinetic Studio v3.0.0](https://github.com/Leonxlnx/cinetic/tree/ba59853731b5c1a8053fcdc979120f62921ce040/skills/cinetic-studio) 装在本仓库的 `.agents/skills/cinetic-studio/`。Git 忽略整个上游目录，换机后需恢复。已有完整安装时保留，缺文件时先核对本地改动，避免直接覆盖。

在仓库根目录使用 Codex 自带的 `$skill-installer`。以下为 Windows PowerShell 示例，其他系统按实际 Codex 目录和 Python 3 命令调整。

```powershell
$codexRoot = if ($env:CODEX_HOME) { $env:CODEX_HOME } else { Join-Path $HOME '.codex' }
python "$codexRoot/skills/.system/skill-installer/scripts/install-skill-from-github.py" --repo Leonxlnx/cinetic --path skills/cinetic-studio --ref v3.0.0 --method git --dest .agents/skills
```

也可从上面固定版本复制整个技能目录。保留 `SKILL.md`、`LICENSE.txt`、`agents/`、`assets/`、`references/` 和 `scripts/`。仅使用动效指导和本地 TypeScript 渲染时，无需额外安装 Python 渲染依赖、旧版 Cinetic 或全局插件。初始化不跑样片。`pnpm tools:check` 对固定版本的 25 个文件做换行归一化与整体摘要核对，不执行上游代码。升级时一起核对发布来源、文件列表、版本和 `.projects/tools/cinetic.ts` 中的摘要。

## 初始化 asciinema 终端录制器

完整初始化时主动检查并补齐录制器。仅导入已有 asciicast v2/v3 文件时，项目依赖已经足够。保留可用的 2.x 或 3.x。不要沿用其他电脑的 WSL 发行版名称、用户目录或处理器架构。

1. **选择录制环境**。Windows 从 PowerShell 运行 `wsl.exe --list --verbose`。优先选择用户指定的开发发行版，其次用可用的默认 Linux 发行版。不要把工具装入 Docker 等应用的内部发行版。非默认发行版在当前会话设置 `$env:VIDEOS_WSL_DISTRO = '实际名称'`，后续 WSL 命令在 `--exec` 前加 `--distribution $env:VIDEOS_WSL_DISTRO`。不改系统默认发行版。如果未启用 WSL 或没有合适的发行版，先完成其余工具初始化，说明缺项和可能需要的重启。Linux 和 macOS 直接在当前系统检查。
2. **检查已有版本**。运行 `asciinema --version` 和 `asciinema rec --help`。Windows 运行 `wsl.exe --exec asciinema --version` 和 `wsl.exe --exec asciinema rec --help`。若命令找不到，先查实际安装位置和非交互 PATH，确认没有重复安装。
3. **安装缺失项**。下面的命令在目标 Linux、WSL 或 macOS 终端内执行。根据 `uname -s`、`uname -m` 和系统包管理器选用一种方案。优先使用现有受信软件源，管理员权限只用于安装。已是 root 时省略 sudo。

| 环境 | 命令 |
| --- | --- |
| Ubuntu、Debian 或对应 WSL | `sudo apt-get update` 后执行 `sudo apt-get install -y --no-install-recommends asciinema` |
| Fedora | `sudo dnf install -y asciinema` |
| Arch Linux | `sudo pacman -S --needed asciinema` |
| macOS 已有 Homebrew | `brew install asciinema` |

精简系统或需要与当前工作区相同的 v3 时，可从[官方发行页](https://github.com/asciinema/asciinema/releases)选择对应架构的独立程序。下载到临时文件，核对该版本该文件的 SHA-256，校验通过后再以 0755 权限安装到 PATH 中。避免覆盖已有程序。Linux x86_64 已验证的组合为 [v3.2.1](https://github.com/asciinema/asciinema/releases/tag/v3.2.1) 的 `asciinema-x86_64-unknown-linux-musl`，SHA-256 为 `bec9781bc8f297a9d3d74ff60205599507f2abba1183578b8b2f22be4c999214`。其他架构、版本和文件必须单独核对。可用 `install -m 0755 <已校验的文件> /usr/local/bin/asciinema` 安装。详见[官方安装说明](https://docs.asciinema.org/manual/cli/installation/)。

4. **验证**。从仓库所在终端重跑第 2 步和 `pnpm tools:check`。检查版本和录制帮助即可，不在初始化过程中开始录制、启用按键采集、关联账号或上传。需要实际录制时参考[终端回放](../../../.projects/README.md#asciinema-终端回放)。

## 验收

- 运行 `pnpm tools:check` 验证本机程序、asciinema、Sharp 原生模块、视频编码和探测。再运行 `pnpm check` 检查类型、ESLint 及隔离测试。只修复失败项并重测。
- 用户需要接入花生时执行 `pnpm tools:check --cloud`。若未登录，用 `hs auth login` 让用户在本机浏览器完成授权，再复查。不要把密码、Cookie、授权回调或令牌写入聊天或仓库。
- 用 `pnpm videos library` 离线查看仓库中的公共分类。需要核对账号时只读运行 `pnpm videos status`，比对文件夹 ID。发现不匹配先说明情况，避免在其他账号重复建库。环境初始化不执行素材同步、上传、项目创建、生成、投稿或 Git 推送。
- 汇报工具版本、验证结果及仍需用户操作的事项。仅登录或网络不可用时，先完成可离线验证的部分，区分本机环境与账号连接状态。
