import type { Take } from './takes.ts'
import { connect, email, hobo, mail, ssh } from './takes.ts'

export const sessionDemo: Take[] = [
  {
    seconds: 22.794,
    title: '同一台开发机，两个终端',
    screens: [
      [
        0,
        ssh,
        [
          [0, email],
          [1.1, mail],
          [2.15, '$'],
        ],
      ],
      [
        5,
        'B   笔记本   /   新终端',
        [
          [5.9, connect],
        ],
      ],
      [
        16,
        hobo,
        [
          [16, connect],
          [16.85, '!  remote-home can request authentication or signing'],
          [17.1, '   during this session.'],
          [18.2, 'homepc@demo:~$'],
        ],
      ],
    ],
    notes: [
      [0, '窗口 A', '保持 SSH 连接'],
      [5, '窗口 B', '同一个 remote-home'],
      [9.2, '拉取代码', 'SSH Agent 转发', '--agent'],
      [11.05, '提交签名', 'GPG 转发', '--gpg'],
      [
        12.9,
        '同时打开',
        '--agent   +   --gpg',
        'connect',
      ],
      [16, '转发已开启', '同机程序可发起请求', 'request'],
      [20.1, '只向可信设备', '开放转发', 'request'],
    ],
  },
  {
    seconds: 15.538,
    title: '在 Hobo 终端里拉取代码',
    screens: [
      [
        0,
        hobo,
        [
          [0, 'homepc@demo:~$'],
          [2.7, '$ cd demo'],
          [5, '$ git pull --ff-only origin main'],
          [13.08, ' * branch            main       -> FETCH_HEAD'],
          [13.75, 'Already up to date.'],
        ],
      ],
    ],
    notes: [
      [0, '窗口 B', 'Hobo 会话'],
      [2.7, '私有仓库', 'demo'],
      [5, 'git pull', '拉取 main 分支'],
      [7.38, '身份认证', '仓库请求验证身份'],
      [9.2, '请求发回本机', '开发机 → 笔记本'],
      [11.12, 'SSH Agent', '在笔记本上认证'],
      [13.75, '拉取成功', '已经是最新版本', 'Already'],
    ],
  },
  {
    seconds: 8.674,
    title: '切回原来的 SSH 窗口提交',
    screens: [
      [
        0,
        ssh,
        [
          [0.42, '$ cd demo'],
          [2.38, '$ echo "pnpm install" >> README.md'],
          [4.76, '$ git diff'],
          [5.48, ' # Demo'],
          [5.7, '+pnpm install'],
          [6.25, '$ git add README.md'],
          [7, '$ git commit -m "Document install"'],
          [7.97, '[main 43c875d] Document install'],
        ],
      ],
    ],
    notes: [
      [0, '窗口 A', '普通 SSH 会话'],
      [2.38, '修改 README', '补一行安装命令'],
      [5.7, '查看改动', '+ pnpm install', '+pnpm'],
      [7, '提交修改', 'git commit', 'commit'],
    ],
  },
  {
    seconds: 9.196,
    title: '验证刚才的提交签名',
    screens: [
      [
        0,
        ssh,
        [
          [0.1, '$ git verify-commit HEAD'],
          [2.05, 'gpg: Good signature from "Video Demo <pilot@example.org>"'],
          [2.52, '     [unknown]'],
          [3.75, 'Primary key fingerprint:'],
          [4.17, '7D5F F4ED CA9C 4470 C7AB  559C 9FBD 49D7 4377 74C3'],
        ],
      ],
    ],
    notes: [
      [0, '校验签名', 'git verify-commit'],
      [
        2.05,
        'Good signature',
        '签名验证通过',
        'Good signature',
      ],
      [
        4.17,
        '提交签名指纹',
        '7D5F  …  74C3',
        '7D5F',
      ],
      [6, '与本机一致', '7D5F  …  74C3', '7D5F'],
    ],
  },
  {
    seconds: 10.234,
    title: '同一个账号，共用一条 GPG 转发',
    screens: [],
    notes: [
      [0, '同一个账号', 'homepc'],
      [2.74, 'GPG 转发', '只开启一条连接'],
      [5.21, 'git commit', '从窗口 A 发起'],
      [7.5, '本机签名', '请求回到笔记本'],
    ],
  },
]
