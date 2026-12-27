import type { Cover, Manifest, Metadata } from '../../types.ts'
import assert from 'node:assert/strict'
import { statSync } from 'node:fs'

export function validateText(title: string, description: string) {
  assert(title && [...title].length <= 80, '标题请控制在 80 字以内')
  assert([...description].length <= 2000, '简介请控制在 2000 字以内')
}

export function validateTags(tags: string[]) {
  assert(tags.length > 0 && tags.length <= 10 && tags.every(tag => tag.trim() && !/[\r\n,]/.test(tag)), '请使用 1 到 10 个单行标签')
}

export function validateImage(image: Cover) {
  assert(image.width >= 960 && image.height >= 600 && statSync(image.cover).size <= 5 * 1024 ** 2, 'B 站封面最低 960×600，最大 5 MB')
}

export function validateMetadata(data: Metadata) {
  const { title, description, tags, options } = data
  validateText(title, description)
  validateTags(tags)
  assert(options.original === undefined || options.original === true, '当前仅支持自制稿件')
  assert(options.noReprint === undefined || typeof options.noReprint === 'boolean', 'noReprint 须为布尔值')
  for (const key of ['creationStatementId', 'seasonId', 'humanType2']) {
    const id = options[key]
    assert(id === undefined || (Number.isSafeInteger(id) && Number(id) > 0), `${key} 须为正整数`)
  }
  assert(Object.keys(options).every(k => [
    'category',
    'humanType2',
    'original',
    'noReprint',
    'creationStatementId',
    'seasonId',
  ].includes(k)), '暂不支持该 B 站平台参数')
  const category = options.category
  assert((typeof category === 'string' && category.trim()) || (Number.isSafeInteger(category) && Number(category) > 0), '请在 distribution.json 配置二级分区 options.category，使用 dist categories bilibili 查询')
}

export function validate(data: Manifest) {
  validateMetadata(data)
  validateImage(data)
  assert(statSync(data.video).size <= 4 * 1024 ** 3, '文件超过 4 GB')
}
