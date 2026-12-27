import type { Context } from '../../../types.ts'
import assert from 'node:assert/strict'
import { api } from './client.ts'

interface Category {
  id: number
  name: string
  children?: Category[]
}

export async function categories(ctx: Context) {
  const { typelist } = await api<{ typelist: Category[] }>(ctx, '/x/vupre/web/archive/pre')
  const list = typelist.flatMap(group => group.children ?? []).map(({ id, name }) => ({ id, name }))
  assert(list.length && list.every(c => Number.isSafeInteger(c.id) && c.name), '未识别 B 站分区列表')
  return list
}

export async function categoryId(ctx: Context, target: unknown) {
  const matches = (await categories(ctx)).filter(c => c.id === target || c.name === target)
  assert(matches.length === 1, '二级分区不存在或重名，请用 dist categories bilibili 核对数字 ID')
  return matches[0].id
}
