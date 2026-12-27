# Hobo

- 别名：hobo-rs
- 所属系列：-
- 花生 PID：307282864922640

## 创作细节

介绍 [hobo-rs/hobo](https://github.com/hobo-rs/hobo)。从出差时在轻便笔记本上使用 Codex 的 SSH 连接切入。公司和家里各有一台主力开发机，分别做公司项目和个人项目。笔记本便携但性能有限，远程开发解决了性能问题，首次配置和私钥分散是引出 Hobo 的关键。

[资料](../../.projects/hobo/资料.md) · [口播定稿](../../.projects/hobo/文稿.md) · [分镜](../../.projects/hobo/分镜.md) · [整片配音](../../.projects/hobo/previews/voice/hobo.m4a) · [开场试镜](../../.projects/hobo/previews/opening/preview.mp4) · [代理转发配音样片](../../.projects/hobo/previews/network-timed/hobo-network.mp4)

## 要做

- 公共问候后用“最近，我经常需要出差”起头，从轻薄本跑项目有点吃力讲到用 Codex 远程开发。区分登录开发机、开发机访问 Git 仓库和提交签名。
- 开场的笔记本是示意插画。没有本人电脑的实物照片时，口播说“带一台轻薄本”。
- 本人打开 Codex 时，两台开发机通常都保持连接，用哪台就在对应设备下创建会话。开场直接说“所以我一般是用 Codex”，只介绍两台机器各跑什么项目，不展开设置和会话操作。动画保留点击“添加”的动作。
- 开场讲布置好任务后可以随时合上笔记本，开发机继续跑测试。结尾区分独立执行的任务和依赖笔记本在线转发的签名。
- 引出 Hobo 时先点明私钥配置麻烦，简述本人用 SSH 拉代码、用 GPG 给提交签名，再讲多台机器重复配置、私钥副本散落各处的安全顾虑。省去让 Codex 拉代码的假想对话和“哪台电脑访问仓库”的问答。
- 首次介绍 Hobo 时，在工具名后补充“是用 Rust 写的”。
- 以 `remote-home` 贯穿单机演示，多机管理时再带回开场列表中的 `remote-fedora`，不引入第三个别名。
- 口播直接讲做法和结果。测试限制、失败记录和复核事项留在资料里。展开介绍代理转发，先区分笔记本连开发机与开发机上的 Codex 连服务端，再跟随一条请求讲清开发机通过 SSH 回到笔记本、经本机代理访问服务端的路径。需要代理是本人的网络环境。口播保留“比如我在开发机上要连 Codex，或者 Google。”Google 只提名称，不展开用途。模拟依赖请求仅用于验证转发。
- 转入演示时先交代 `remote-home` 来自笔记本上的 `~/.ssh/config`。展示配置示例，突出 `Host remote-home`，再对应到 Hobo 命令。登录检查留在拍摄准备阶段。
- 用[用户提供的 Codex 截图](图片/01-Codex-SSH.png)做推镜动画。两条真实连接别名为 `remote-home`、`remote-fedora`，列表为动画补绘。
- 继续采用 Motion Canvas。保留转发请求和结果往返、私钥停在笔记本的视觉表达，以及只向可信设备转发的提示。参考[分镜经验](../../.agents/skills/scene-rendering/motion-canvas.md)。

## 不要做

- 口播不加“你看”这句引导语，直接讲操作或结果。
- 不再用“换台服务器，Git 还得重配？”作为主线。不要把手动拷贝私钥画成 Codex 连接 SSH 的默认行为。
- 不推断两个别名分别属于哪台机器。画面不出现真实地址、用户名、私钥内容或公司代码。示意画面与真实操作分清。

## 决定与进度

口播第三版已定稿。[花生项目](https://www.huasheng.cn/video/307282864922640)已完成精准自然版配音，1.4 倍，字幕开，配乐关。52 段正文按 26 镜提交，云端 83 段、194 条字幕，合计 6 分 14.672 秒。已核对字幕、稿件和[本地时间轴](../../.projects/hobo/previews/voice/timeline.csv)。云端 READY 表示占位版已生成，自制画面尚未替换。

本人已看完[本地完整版 V1](../../.projects/hobo/previews/local/hobo-full-v1.mp4)，确认审片通过。[封面](图片/02-封面-Hobo.jpg)和[投稿资料](../../.projects/hobo/投稿.md)已准备，待本人确认。未回写花生，未发布。投稿前单独确认，使用已审过的本地文件。

本期由花生提供配音和字幕，本地制作画面和合成。见[逐镜总览](../../.projects/hobo/previews/local/hobo-full-v1-review.jpg)。三组操作用隔离 Linux 测试账号和示例仓库重新实测。画面采用终端输出节选重绘，蓝色 A 是普通 SSH，橙色 B 是 Hobo。B 拉取代码，A 修改 README、提交并验签。

本人已确认[4 号音色完整口播试听](../../.projects/hobo/previews/voice/flash04-hobo/完整口播试听.html)通过，另存[分章音频](../../.projects/hobo/previews/voice/flash04-hobo/Hobo-04.m4a)。定稿 52 段使用 CosyVoice 3.5 Flash 参考录音 02，1.2 倍直接生成，未额外降噪或增强人声，时长 6 分 12.933 秒。已审 V1 的音轨和时间轴保持原样。

用通用命令 `pnpm videos backup hobo` 生成 ZIP 和校验文件，供本人上传飞牛 NAS。只询价过花生素材库，未上传备份。

出差用的轻薄本是另一台电脑。合盖用示意动画，强调已经独立运行的后台任务。如后续改用真实 Codex 演示，先在轻薄本复核对应操作。[早期三镜](../../.projects/hobo/previews/motion/preview.mp4)保留作视觉参考。
