import type { Context } from '../../../types.ts'
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { Hash } from '@smithy/core/serde'
import { SignatureV4 } from '@smithy/signature-v4'
import { get, origin, session } from './client.ts'

export type Kind = 'video' | 'cover'

const services = {
  video: {
    service: 'vod',
    version: '2020-11-19',
    action: 'UploadInner',
    params: { SpaceName: 'aweme' },
  },
  cover: {
    service: 'imagex',
    version: '2018-08-01',
    action: 'ImageUpload',
    params: { ServiceId: 'jm8ajry58r' },
  },
}

export async function authorize(ctx: Context, userId: string) {
  const auth = session(ctx)
  assert(auth.userId === userId, '抖音上传账号已变更')
  const data = await get(ctx, 'uploadAuth', auth.cookies, {
    aid: '2906',
    device_platform: 'web',
    app_name: 'aweme_creator_platform',
  })
  try {
    const { AccessKeyID, SecretAccessKey, SessionToken, CurrentTime } = JSON.parse(data.auth)
    assert([AccessKeyID, SecretAccessKey, SessionToken].every(v => typeof v === 'string' && v))
    const now = Date.parse(CurrentTime)
    return {
      credentials: {
        accessKeyId: String(AccessKeyID),
        secretAccessKey: String(SecretAccessKey),
        sessionToken: String(SessionToken),
      },
      offset: Number.isFinite(now)
        ? now - Date.now()
        : 0,
      userId,
    }
  }
  catch {
    throw new Error('未获得有效的抖音临时上传授权')
  }
}

type Ticket = Awaited<ReturnType<typeof authorize>>

export async function send(ctx: Context, url: URL, init: RequestInit, stage: string) {
  const response = await ctx.request(url, {
    ...init,
    redirect: 'error',
    signal: AbortSignal.timeout(120000),
  }).catch(() => {
    throw new Error(`${stage}网络异常，请核对平台记录`)
  })
  const data = await response.json().catch(() => null)
  const error = data?.ResponseMetadata?.Error
  if (!response.ok || error || !data) {
    const code = /^[\w.-]{1,48}$/.test(error?.Code ?? '')
      ? error.Code
      : ''
    throw new Error(`${stage}失败 HTTP ${response.status} ${code}`)
  }
  return data
}

// 只允许申请上传位置、确认素材入库。账号 Cookie 留在创作者中心。
export async function media(ctx: Context, ticket: Ticket, kind: Kind, input: { size: number } | { sessionKey: string }) {
  const spec = services[kind]
  const init = 'size' in input
  const url = new URL(`https://${spec.service}.bytedanceapi.com/`)
  const query: Record<string, string> = {
    Action: (init ? 'Apply' : 'Commit') + spec.action,
    Version: spec.version,
    ...spec.params,
    app_id: '2906',
    user_id: ticket.userId,
  }
  if (init) {
    query.s = randomBytes(8).toString('hex')
    if (kind === 'video') {
      Object.assign(query, {
        FileType: 'video',
        FileSize: String(input.size),
        IsInner: '1',
      })
    }
  }
  const body = init
    ? undefined
    : JSON.stringify({
        SessionKey: input.sessionKey,
        Functions: kind === 'video'
          ? [
              { name: 'GetMeta' },
              {
                name: 'Snapshot',
                input: { SnapshotTime: 0 },
              },
            ]
          : undefined,
      })
  const signer = new SignatureV4({
    credentials: ticket.credentials,
    service: spec.service,
    region: 'cn-north-1',
    sha256: Hash.bind(null, 'sha256'),
    applyChecksum: !init,
  })
  const method = init ? 'GET' : 'POST'
  const { headers } = await signer.sign({
    method,
    protocol: 'https:',
    hostname: url.hostname,
    path: '/',
    query,
    headers: {},
    body,
  }, {
    signingDate: new Date(Date.now() + ticket.offset),
  })
  url.search = new URLSearchParams(query).toString()
  const result = await send(ctx, url, {
    method,
    headers: {
      ...headers,
      origin,
      referer: `${origin}/`,
      ...(init
        ? {}
        : { 'content-type': 'application/json' }),
    },
    body,
  }, query.Action)
  assert(result.Result, '抖音上传服务未返回素材结果')
  return result.Result
}
