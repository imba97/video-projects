import type { Context } from '../distribution/types.ts'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { it } from 'node:test'
import { selectCookies, session } from '../distribution/adapters/douyin/api/client.ts'
import { saveLogin } from '../distribution/adapters/douyin/login.ts'
import { douyin } from '../distribution/adapters/index.ts'
import { platform, publishingPlatform } from '../distribution/registry.ts'
import { sessionVariable } from '../distribution/utils/session.ts'
import { readJson } from '../files.ts'
import { fixture } from './fixture.ts'

const auth = {
  userId: '123',
  cookies: { sessionid: 'example' },
}
function mock(handler: (url: URL) => Response): Context {
  return {
    alias: 'default',
    file: 'unused',
    env: {
      CI: 'true',
      DOUYIN_SESSION: JSON.stringify(auth),
    },
    request: async (input, init) => {
      const url = input as URL
      assert.equal(url.origin, 'https://creator.douyin.com')
      assert.equal(init?.method, 'GET')
      assert.equal(init.redirect, 'error')
      assert.equal(new Headers(init.headers).get('cookie'), 'sessionid=example')
      return handler(url)
    },
  }
}

function user(id = '123') {
  return Response.json({
    status_code: 0,
    user: { uid: id, nickname: '测试账号' },
  })
}

it('抖音注册投稿能力，CI 不启动窗口或回退到本机缓存', async () => {
  assert.equal(platform('douyin'), douyin)
  assert.equal(publishingPlatform('douyin'), douyin)
  const ctx = mock(() => user())
  await assert.rejects(douyin.login(ctx), /CI/)
  assert.equal(sessionVariable('douyin', 'a-b_c'), 'DOUYIN_SESSION_A_0B_1C')
  assert.throws(() => session({ ...ctx, alias: 'other' }), /DOUYIN_SESSION_OTHER/)
  assert.deepEqual(await douyin.account(ctx), { id: '123', name: '测试账号' })
})

it('扫码成功后校验账号并仅保留登录字段，别名拒绝换绑', async (t) => {
  const { root } = fixture(t)
  const ctx = mock(() => user())
  ctx.env = {}
  ctx.file = join(root, 'session.json')
  const cookies = selectCookies([
    { name: 'sessionid', value: 'example' },
    { name: 'unrelated', value: 'omit' },
  ])
  await saveLogin(ctx, cookies)
  assert.deepEqual(readJson(ctx.file, null), auth)
  ctx.request = mock(() => user('456')).request
  await assert.rejects(saveLogin(ctx, cookies), /别名/)
  await assert.rejects(douyin.account(ctx), /不符/)
  assert.deepEqual(readJson(ctx.file, null), auth)
  ctx.file = join(root, 'new.json')
  ctx.request = mock(() => Response.json({ status_code: 8 })).request
  await assert.rejects(saveLogin(ctx, cookies), /失效/)
  assert.ok(!existsSync(ctx.file))
})

it('作品 ID 和游标保持整数精度，仅输出作品摘要', async () => {
  const ctx = mock((url) => {
    if (!url.pathname.endsWith('/work_list'))
      return user()
    assert.equal(url.searchParams.get('count'), '1')
    assert.equal(url.searchParams.get('max_cursor'), '0')
    return new Response('{"status_code":0,"aweme_list":[{"aweme_id":7999999999999999999,"desc":"作品","create_time":1234,"video":"私人地址"}],"total":2,"has_more":1,"max_cursor":9111111111111111111}')
  })
  const result = await douyin.works(ctx, 1, '0')
  assert.equal(result.nextCursor, '9111111111111111111')
  assert.equal(result.total, 2)
  assert.deepEqual(result.items, [
    { id: '7999999999999999999', title: '作品', createdAt: 1234 },
  ])
  await assert.rejects(douyin.works(ctx, 0, '0'), /作品数/)
  await assert.rejects(douyin.works(ctx, 1, '-1'), /游标/)
})

it('登录失效、请求异常或账号不符时不查询作品、不泄露原始响应', async () => {
  let calls = 0
  const ctx = mock(() => {
    calls++
    return user('456')
  })
  await assert.rejects(douyin.works(ctx, 1, '0'), /不符/)
  assert.equal(calls, 1)
  const failure = mock(() => Response.json({ status_code: 401, status_msg: 'private' }))
  await assert.rejects(douyin.account(failure), { message: '抖音查询失败，状态码 401，请在官方页面核对' })
  assert.throws(() => selectCookies([
    { name: 'sessionid', value: 'xyz;injected=yes' },
  ]), /格式错误/)
})
