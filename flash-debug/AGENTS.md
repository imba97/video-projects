# 一个随时启动的日志收集工具

- 别名：Flash Debug、flash-debug、日志收集工具
- 所属系列：-
- 花生 PID：-

## 创作细节

独立项目，主题是开发者临时启动日志收集工具，排查一次能复现的问题。沿用[博客原文](https://imba97.com/post/821)的标题。核心矛盾是平时存太多细节成本高，出问题时又恰好缺少关键一步。

- [口播初稿](../.projects/flash-debug/文稿.md)按本人分享开源项目的口吻写，供审稿。建议面向开发者，横屏 16:9，约 60～75 秒。使用全局的本人音色 `imba97`。
- 建议开场用“接口返回 200，商品列表怎么还是一片空白？”引出一个模拟案例。空白页是示例情境，录屏实际展示的是 Inspector 接收模拟日志、筛选和回看。
- 封面备选文案为“200 OK，页面却白了？”搭配图 04 与图 05 中的三行日志。视频正式标题保持不变。

### 资料与事实核对

| 来源 | 本期可讲 | 可留在简介或以后单讲 |
| --- | --- | --- |
| [作者原文](https://imba97.com/post/821) | 订单、支付等关键记录长期保留，临时排查时再集中看细节 | SLS、观测云的例子和自定义域名配置 |
| [主仓库中文说明](https://github.com/flash-debug-js/flash-debug/blob/717a8b6e2d80f47335ae159fbc0e4233ea24e93a/README_CN.md) | Node.js ≥ 22.14。默认用 `npx flash-debug` 启动本地面板并尝试建立临时公网隧道。只看本机可加 `--no-tunnel` | 按来源和级别筛选、Android ADB、HarmonyOS HDC、底层 [Flash Nexus](https://github.com/flash-nexus) |
| [组织首页](https://github.com/flash-debug-js) | 片尾给出 [flash-debug-js/flash-debug](https://github.com/flash-debug-js/flash-debug) | [Flutter SDK](https://github.com/flash-debug-js/flutter-sdk)、[Nitro 集成](https://github.com/flash-debug-js/nitro-flash-debug)、[接入技能](https://github.com/flash-debug-js/skills) |

应用可用 `POST /api/v1/logs/batch` 上报。启动面板后还需要把待调试程序接入，只有收到的记录才能展示。演示使用本机服务，公网访问只按文档介绍。

### 素材清单

编号对应本机文件名前缀。路径、大小和校验值见[素材记录](../.projects/flash-debug/materials.json)。图 01～04 可按来源取回原图。图 05 和录屏 01 为本期制作，尚未入库。

| 素材 | 来源与规格 | 适合的画面 |
| --- | --- | --- |
| 图 01 | [博客原图](https://imba97.com/uploads/2026/11/flash-debug-1.png) · 1920×919 | Flutter 日志全景，备用。上片前复看业务字段 |
| 图 02 | [博客原图](https://imba97.com/uploads/2026/11/flash-debug-2.png) · 694×169 | 终端排版参考。含本机路径、自定义域名，成片用干净的命令字幕 |
| 图 03 | [仓库原图](https://github.com/flash-debug-js/flash-debug/blob/717a8b6e2d80f47335ae159fbc0e4233ea24e93a/.github/assets/inspector.png) · 3200×2000 | 多来源列表，适合展示来源栏。右上显示 Offline，实时场景用录屏 |
| 图 04 | [Inspector 图标](https://github.com/flash-debug-js/flash-debug/blob/717a8b6e2d80f47335ae159fbc0e4233ea24e93a/packages/inspector/public/icons/inspector/icon-512.png) · 512×512 | 标题及片尾项目标识 |
| 图 05 | 本机实测 · 2560×1440 | 重点放大 200 OK、`items: null` 和 `map` 报错三行，适合停帧讲解 |
| 录屏 01 | 本机实测 · 1280×720，25 fps，H.264，无声，14.8 秒 | 约 0～6 秒逐条接收，6～8 秒筛选 ERROR，随后恢复 ALL 并依次选中响应和错误 |

复拍时用 Flash Debug 0.5.2，仅监听本机。以示例客户端逐条上报 4 条 web、2 条 server 日志，按顺序为打开商品列表、请求 `GET /api/products`、查无商品、返回 200、响应 `{"items":null}`、前端读取 `map` 报错。已核对接口回读和面板实时显示。每次重拍使用新事件 ID，避免去重。

### 分镜建议（待审）

| 时间 | 讲什么 | 画面 |
| --- | --- | --- |
| 0～5 秒 | 200 OK，页面却白了 | 图 05 先只露出 200 OK，叠加问题。标明“模拟案例” |
| 5～18 秒 | 平时哪些日志值得一直存 | 图 03 来源栏切到“长期保留 / 临时排查”两组例子 |
| 18～32 秒 | 工具名、如何启动、谁来上报 | 图 04、标题和命令字幕。先显示 `npx flash-debug`，本地演示补上 `--no-tunnel`。标出 Web 和 Server 指向同一面板 |
| 32～52 秒 | 找到空白页的原因 | 录屏 01 按实际操作播放，配合图 05 放大最后三行，给观众时间读完 |
| 52～65 秒 | 远程协作和开源地址 | 简图展示临时地址连接两台设备，片尾保留仓库路径及启动命令 |

## 要做

- 标题用《一个随时启动的日志收集工具》，查找项目时优先识别 `flash-debug`。
- 先整理文字、图片与演示素材，再进入花生制作。收尾从实际用过的素材中总结可复用项。

## 不要做

- 不预先搜罗固定素材。此次先筹备，不上传未选定的候选图。
- 编辑注意事项：原文的“99%”属于作者感受，避免当作统计结论。勿暗示工具能补回未采集的历史日志、自动监听所有应用或替代长期留存。画面避开真实业务数据、密钥和可用的外网入口。

## 决定与进度

- 已定项目名、标题与资料来源。已整理 5 张图片和 1 段录屏，尚未在花生建项、配音或生成成片。
- 下一步确认首发平台与横竖屏，以及是否采用模拟案例。若有本人愿意公开的排障经历，可替换示例。竖屏需重新排版，优先放大单行日志。
- 审稿和分镜通过后，建议先选图 04、图 05 和录屏 01，核对花生入库与制作范围，建项后登记 PID 和实际引用。配音试听时核对 Flash Debug、null、map 的读音。
