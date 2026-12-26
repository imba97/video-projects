---
name: tool-setup
description: 初始化或检查本视频仓库的工具环境。适用于换电脑、刚克隆仓库、恢复依赖或排查 Node.js、pnpm、esno、Sharp、FFmpeg、FFprobe 和花生 CLI 不可用的问题。用户说“工具初始化”或“同步开发工具”时使用。
---

# 工具初始化

在本仓库根目录工作。先检查，再补缺。只要求诊断时不安装或改配置。初始化时保留已可用的版本和用户的包管理习惯，不重置工作区或修改项目记忆。

## 恢复本机环境

1. 读取根目录的 `package.json`、`pnpm-workspace.yaml` 和 `AGENTS.md`，检查 Git、Node.js 和 pnpm 的版本。按 `engines.node` 选择兼容的 Node.js，优先复用本机版本管理器。按 `packageManager` 指定的版本使用 pnpm。缺少 pnpm 时可用现有 Corepack，或用 npm 安装该精确版本。
2. 在仓库根目录执行 `pnpm install --frozen-lockfile`，包含开发依赖和 prepare 钩子。Sharp、esno、TypeScript 和代码检查工具随锁文件安装。不要跨设备复制 node_modules。若锁文件与配置不一致，报告差异，保留锁文件。若 Sharp 无法加载，核对 Node 架构、平台原生可选依赖和 pnpm 构建策略，在当前平台重装依赖。
3. 运行 `ffmpeg -version` 和 `ffprobe -version`。两者齐全时保留现有安装。如果命令找不到，先查安装位置和 PATH。缺少时用设备现有包管理器安装包含两者的 FFmpeg 套件。Windows 可先用 `winget show --id Gyan.FFmpeg -e` 核实，再用 `winget install --id Gyan.FFmpeg -e` 安装。macOS 可用 `brew install ffmpeg`，Linux 可用发行版的 ffmpeg 包。刷新当前进程 PATH 并复查，保留其他路径。
4. 查找 `hs --version`，也检查 `HS_HOME` 或用户目录下的 `.hs/bin`。Windows 文件名为 `hs.exe`。如果已有安装可直接用完整路径。缺少时使用[花生官方 CLI 安装方式](https://github.com/huasheng-labs/huasheng-cli)，例如 `npm install -g @huasheng-labs/hs`。不从其他设备复制凭据。

## 本地分镜工具

- 分镜组件、语法高亮、终端解析器、Motion Canvas、React 和 Remotion Player 随 pnpm 安装。保持 `remotion` 和 `@remotion/player` 的锁定版本一致。用 `pnpm check` 校验预览与编码入口能否打包到浏览器，不启动试片。
- 正式出片需要本机 Chrome。若未使用默认安装位置，设置 `CHROME_PATH` 指向浏览器程序。核对本期中英文字体及 FFmpeg 的 H.264、AAC 支持。换字体后让已有画面缓存失效。
- 导入 asciicast v2/v3 文件只需项目依赖。要现场录制时，在实际录制所用的 Linux 或 WSL 发行版检查 `asciinema --version`。缺失时用该系统的软件包管理器安装 asciinema，无须关联云端账号。只在本地保存录制。详见[终端回放](../../../.projects/README.md#asciinema-终端回放)。

## 验收

- 运行 `pnpm tools:check` 验证本机程序、Sharp 原生模块、视频编码和探测。再运行 `pnpm check` 检查类型、ESLint 及隔离测试。只修复失败项并重测。
- 用户需要接入花生时执行 `pnpm tools:check --cloud`。若未登录，用 `hs auth login` 让用户在本机浏览器完成授权，再复查。不要把密码、Cookie、授权回调或令牌写入聊天或仓库。
- 用 `pnpm videos library` 离线查看仓库中的公共分类。需要核对账号时只读运行 `pnpm videos status`，比对文件夹 ID。发现不匹配先说明情况，避免在其他账号重复建库。环境初始化不执行素材同步、上传、项目创建、生成、投稿或 Git 推送。
- 汇报工具版本、验证结果及仍需用户操作的事项。仅登录或网络不可用时，先完成可离线验证的部分，区分本机环境与账号连接状态。
