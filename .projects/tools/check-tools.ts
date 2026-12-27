import { Buffer } from 'node:buffer'
import { execFileSync } from 'node:child_process'
import process from 'node:process'
import { checkCinetic } from './cinetic.ts'
import { hs, hsBinary } from './huasheng.ts'

function run(command: string, args: string[], input?: Buffer) {
  return execFileSync(command, args, {
    windowsHide: true,
    timeout: 15000,
    input,
    env: { ...process.env, HS_NO_UPDATE_CHECK: '1' },
    stdio: ['pipe', 'pipe', 'pipe'],
  })
}

function recorderVersion() {
  const windows = process.platform === 'win32'
  const distro = process.env.VIDEOS_WSL_DISTRO?.trim()
  const target = windows
    ? `WSL / ${distro || '默认发行版'}`
    : process.platform
  const command = windows ? 'wsl.exe' : 'asciinema'
  const prefix = windows
    ? [
        ...(distro
          ? ['--distribution', distro]
          : []),
        '--exec',
        'asciinema',
      ]
    : []
  let version: string
  try {
    version = run(command, [...prefix, '--version']).toString().trim()
    run(command, [...prefix, 'rec', '--help'])
  }
  catch {
    throw new Error(`${target} 无法运行 asciinema，请用 $tool-setup 检查录制环境。已有 .cast 文件仍可导入。`)
  }
  if (!/\basciinema\s+v?[23]\./i.test(version))
    throw new Error(`${target} 未识别的录制器版本 ${version}，请核对 asciicast v2/v3 支持`)
  return `${version}  (${target})`
}

async function check(name: string, operation: () => string | Promise<string>) {
  try {
    console.log(`✓ ${name}  ${await operation()}`)
  }
  catch (error) {
    console.error(`✗ ${name}  ${error instanceof Error
      ? error.message
      : String(error)}`)
    process.exitCode = 1
  }
}

async function main() {
  await check('Node.js', () => {
    if (Number(process.versions.node.split('.')[0]) < 24)
      throw new Error('需要 Node.js 24 或更高版本')
    return process.version
  })
  await check('Git', () => run('git', ['--version']).toString().trim())
  await check('Cinetic Studio', () => checkCinetic())
  await check('终端录制', recorderVersion)
  await check('Sharp', async () => {
    const { default: sharp } = await import('sharp')
    const png = await sharp(Buffer.alloc(12), {
      raw: { width: 2, height: 2, channels: 3 },
    })
      .resize(4, 4)
      .png()
      .toBuffer()
    const info = await sharp(png).metadata()
    if (info.width !== 4 || info.height !== 4 || info.format !== 'png')
      throw new Error('PNG 编解码或缩放失败')
    return `${sharp.versions.sharp}  libvips ${sharp.versions.vips}  PNG 读写与缩放正常`
  })
  for (const tool of ['ffmpeg', 'ffprobe'])
    await check(tool, () => run(tool, ['-version']).toString().split(/\r?\n/)[0])

  await check('视频处理', () => {
    const video = run('ffmpeg', [
      '-v',
      'error',
      '-f',
      'lavfi',
      '-i',
      'color=size=16x16:rate=1',
      '-frames:v',
      '1',
      '-c:v',
      'rawvideo',
      '-f',
      'nut',
      'pipe:1',
    ])
    const probe = run('ffprobe', [
      '-v',
      'error',
      '-show_entries',
      'stream=width,height',
      '-of',
      'csv=p=0',
      'pipe:0',
    ], video)
    if (probe.toString().trim() !== '16,16')
      throw new Error('视频流尺寸不符')
    return 'FFmpeg 生成的测试帧已通过 FFprobe 校验'
  })
  await check('花生 CLI', () => run(hsBinary(), ['--version']).toString().trim())
  if (process.argv.includes('--cloud')) {
    await check('花生登录', () => {
      hs('auth', 'status')
      return '已登录'
    })
  }
}

void main()
