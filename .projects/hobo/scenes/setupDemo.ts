import type { Take } from './takes.ts'
import { apply, collect, email, key, laptop, mail, ssh } from './takes.ts'

export const setupDemo: Take[] = [
  {
    seconds: 16.021,
    title: '两台开发机，用两个账号模拟',
    screens: [
      [
        0,
        'Linux   /   测试环境',
        [
          [0.2, 'homepc@remote-home'],
          [1.5, 'fedorapc@remote-fedora'],
          [3.3, 'System    Linux x86_64  /  bash'],
        ],
      ],
      [
        7.25,
        laptop,
        [
          [7.3, '$ hobo --version'],
          [8.2, 'hobo 0.1.4'],
        ],
      ],
    ],
    notes: [
      [0, '演示环境', 'Linux  ·  两个测试账号'],
      [
        4.8,
        '沿用 SSH 别名',
        'remote-home',
        'remote-home',
      ],
      [7.25, '本机安装', 'Hobo  0.1.4'],
      [9.15, '远端系统', 'Linux  /  bash'],
      [11, '本机已配置', 'Git  +  SSH  +  GPG'],
    ],
  },
  {
    seconds: 12.331,
    title: '收集本机的配置和公钥',
    screens: [
      [
        0,
        ssh,
        [
          [0, '$ git config --get user.email'],
          [1.7, '$'],
        ],
      ],
      [
        3.6,
        laptop,
        [
          [3.9, collect],
          [5.7, '[OK]  Local profile saved'],
          [6.2, 'Included  Git identity, SSH public key, GPG public key'],
          [7.55, ''],
          [7.6, 'Git       Video Demo <pilot@example.org>'],
          [10.1, `GPG key   ${key}`],
        ],
      ],
    ],
    notes: [
      [0, '部署前', '远端邮箱为空'],
      [3.6, 'collect', '读取本机身份与公钥'],
      [7.4, 'Git 身份', mail, 'Video Demo'],
      [
        10.1,
        '签名密钥指纹',
        '7D5F  …  74C3',
        'GPG key',
      ],
    ],
  },
  {
    seconds: 12.241,
    title: '先看部署预览',
    screens: [
      [
        0,
        laptop,
        [
          [0, '$ hobo add remote-home'],
          [1, '[OK]  homepc@remote-home  /  Registered'],
        ],
      ],
      [
        2.5,
        laptop,
        [
          [2.5, '$ hobo diff remote-home'],
          [3.55, '[PLAN]  remote-home  /  Deployment preview  /  6 files'],
          [4, '+  .config/hobo/signing.gpg'],
          [4.23, '+  .config/hobo/gnupg/common.conf'],
          [4.46, '+  .config/hobo/gnupg/gpg.conf'],
          [4.69, '+  .config/hobo/git-gpg'],
          [4.92, '+  .gitconfig'],
          [5.15, '+  .config/hobo/deployment.json'],
        ],
      ],
    ],
    notes: [
      [0, 'add', '登记 remote-home'],
      [2.5, 'diff', '预览变更'],
      [5.68, '6 个文件', '首次部署', '6 files'],
      [
        8.1,
        'Git 配置',
        '.gitconfig',
        '.gitconfig',
      ],
      [
        10,
        '公钥和签名脚本',
        'signing.gpg  /  git-gpg',
        'signing.gpg|git-gpg',
      ],
    ],
  },
  {
    seconds: 14.521,
    title: '确认身份，再部署',
    screens: [
      [
        0,
        laptop,
        [
          [0, '$ hobo diff remote-home'],
          [0.8, 'Git       Video Demo <pilot@example.org>'],
          [1.4, 'Signing   Commits and tags (public key only)'],
          [1.7, `GPG key   ${key}`],
          [4.4, apply],
          [5.5, '[OK]  remote-home  /  Deployment complete  /  6 files'],
          [6.3, '$ hobo diff remote-home'],
          [7.45, '[OK]  remote-home  /  No changes'],
        ],
      ],
      [
        9.3,
        ssh,
        [
          [9.32, email],
          [10.55, mail],
          [12.1, '$ git config user.name'],
          [13.1, 'Video Demo'],
        ],
      ],
    ],
    notes: [
      [0, '核对邮箱', mail, 'Video Demo'],
      [
        1.7,
        '核对指纹',
        '7D5F  …  74C3',
        'GPG key',
      ],
      [4.4, 'deploy', '确认后写入远端', 'deploy'],
      [
        7.45,
        'No changes',
        '已和本机一致',
        'No changes',
      ],
      [9.3, '再次查邮箱', 'remote-home', mail],
      [
        12.9,
        '姓名也一致',
        'Video Demo',
        'Video Demo',
      ],
    ],
  },
  {
    seconds: 13.814,
    title: '用临时仓库测试签名',
    screens: [
      [
        0,
        laptop,
        [
          [0.36, '$ hobo test remote-home --approve'],
          [4.9, 'SSH       [OK]  Profile key available'],
          [5.4, 'GPG       [OK]  Agent responding'],
          [6.8, 'Commit    [OK]  Signed and verified'],
          [9.1, 'Tag       [OK]  Signed and verified'],
          [10.4, `GPG key   ${key}`],
          [11.2, '[OK]  remote-home  /  Checks passed'],
        ],
      ],
    ],
    notes: [
      [0, 'test', 'remote-home'],
      [3.9, '临时仓库', '测试提交和标签'],
      [6.8, 'Commit', '提交签名通过', 'Commit'],
      [9.1, 'Tag', '标签签名通过', 'Tag'],
      [
        11.2,
        'Checks passed',
        '两项验签通过',
        'verified',
      ],
    ],
  },
]
