import type { Take } from './takes.ts'
import { apply, collect, email, key, laptop, mail, next, ssh } from './takes.ts'

export const fleetDemo: Take[] = [
  {
    seconds: 17.051,
    title: '换了签名密钥，先预览两台的变更',
    screens: [
      [
        0,
        laptop,
        [
          [0, '$ hobo add remote-fedora'],
          [1.22, '[OK]  fedorapc@remote-fedora  /  Registered'],
          [2.88, '$ hobo status --live'],
          [3.95, '[INFO]  Live checks  /  2 machines'],
          [4.31, 'Target         SSH     Config   Proxy  Forwarding'],
          [4.6, 'remote-fedora  Online  Current  Off    None'],
          [4.86, 'remote-home    Online  Current  Off    None'],
        ],
      ],
      [
        6.9,
        `${laptop}   /   换钥后`,
        [
          [7, `GPG key   ${next}`],
          [9.25, collect],
          [10.52, '[OK]  Local profile saved'],
          [11.12, '$ hobo sync --all'],
          [12.21, '[PLAN]  Sync  /  2 pending'],
          [13, '[PLAN]  remote-fedora  Preview  /  3 files'],
          [13.42, '[PLAN]  remote-home    Preview  /  3 files'],
        ],
      ],
    ],
    notes: [
      [0, '第二台', 'remote-fedora'],
      [
        2.88,
        'status --live',
        '检查两台连接',
        'Online',
      ],
      [
        6.9,
        '新的签名密钥',
        'AE03  …  1747',
        'GPG key',
      ],
      [9.25, '重新收集', '更新本机配置'],
      [11.12, 'sync --all', '批量预览'],
      [13, '2 台开发机', '等待更新', 'pending'],
      [15, '每台 3 个文件', '预览阶段', '3 files'],
    ],
  },
  {
    seconds: 8.251,
    title: '只给 remote-home 部署新密钥',
    screens: [
      [
        0,
        laptop,
        [
          [0, apply],
          [1.6, '[OK]  remote-home  /  Deployment complete  /  3 files'],
          [2.62, ''],
          [2.7, 'remote-home'],
          [3.2, next],
          [5, 'remote-fedora'],
          [5.42, key],
        ],
      ],
    ],
    notes: [
      [0, '单独部署', 'remote-home'],
      [2.7, '比对远端指纹', '两台分别读取'],
      [3.9, '新公钥', 'AE03  …  1747', 'AE03'],
      [6, '原公钥', '7D5F  …  74C3', '7D5F'],
    ],
  },
  {
    seconds: 18.296,
    title: '仓库邮箱优先，停用前预览恢复',
    screens: [
      [
        0,
        ssh,
        [
          [0.22, '$ git config --global user.email'],
          [1.53, mail],
          [2.9, '$ git config user.email work@example.org'],
        ],
      ],
      [
        6.11,
        'A   普通 SSH   /   全局配置更新后',
        [
          [6.22, '$ git config --global user.email'],
          [7.42, 'changed@example.org'],
          [8.52, email],
          [9.65, 'work@example.org'],
        ],
      ],
      [
        12.24,
        laptop,
        [
          [12.74, '$ hobo restore remote-home'],
          [14.2, '[PLAN]  remote-home  /  Restore preview  /  6 files'],
          [14.83, '[WARN]  Remove the managed signing key'],
          [15.2, '        and Git signing settings.'],
          [15.76, '-  .config/hobo/signing.gpg'],
          [16.1, '-  .gitconfig'],
          [16.62, 'Sync will pause after this operation.'],
        ],
      ],
    ],
    notes: [
      [0, '全局邮箱', mail],
      [
        2.9,
        '当前仓库',
        'work@example.org',
        'work@',
      ],
      [
        6.11,
        '全局邮箱已更新',
        'changed@example.org',
        'changed@',
      ],
      [
        8.52,
        '仓库配置优先',
        'work@example.org',
        'work@',
      ],
      [12.24, 'restore', '先预览恢复范围'],
      [
        15.76,
        '6 个文件',
        '仅预览，未执行',
        'Restore preview',
      ],
    ],
  },
]
