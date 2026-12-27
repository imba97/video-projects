import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { readText } from './files.ts'

// 官方 v3.0.0 (ba59853731b5c1a8053fcdc979120f62921ce040) 的文本清单。
// 统一换行后依次加入相对路径和内容，忽略 Python 运行缓存。
const expected = '79f1402ed5254cd53bfc8defb912efe5beffc74eb58504df554299523775f707'
const files = `LICENSE.txt SKILL.md agents/openai.yaml
assets/listen.html assets/pair.html assets/review.html assets/script.html
references/catalog.json references/directing.md references/effects.md references/launch.md
references/tools.md references/type-and-vfx.md scripts/fx.py scripts/fx_preview.py
scripts/kinetic.py scripts/lettering.py scripts/listen.py scripts/motion.py scripts/review.py
scripts/rhythm.py scripts/sound.py scripts/stage.py scripts/study.py scripts/tempo.py`.split(/\s+/).sort()

export function checkCinetic(dir = join(import.meta.dirname, '../../.agents/skills/cinetic-studio')) {
  const hash = createHash('sha256')
  for (const name of files) {
    const path = join(dir, name)
    if (!existsSync(path))
      throw new Error(`缺少 ${name}，请用 $tool-setup 恢复 Cinetic Studio v3.0.0`)
    hash.update(`${name}\0${readText(path)}\0`)
  }
  if (hash.digest('hex') !== expected)
    throw new Error('安装内容与 Cinetic Studio v3.0.0 不一致，请核对版本和本地改动')
  return `v3.0.0 · ${files.length} 个文件与固定版本一致`
}
