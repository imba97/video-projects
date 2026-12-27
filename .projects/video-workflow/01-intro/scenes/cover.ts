import process from 'node:process'
import { renderCover } from './render-cover.ts'

renderCover(import.meta.dirname, '01-封面-做一个视频工作流.jpg').catch((error: Error) => {
  console.error(error.message)
  process.exitCode = 1
})
