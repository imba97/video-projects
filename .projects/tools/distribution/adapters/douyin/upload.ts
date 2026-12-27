import type { Context } from '../../types.ts'
import type { Kind } from './api/media.ts'
import assert from 'node:assert/strict'
import { open } from 'node:fs/promises'
import { authorize, media } from './api/media.ts'
import { storage, transfer } from './api/storage.ts'

export async function uploadFile(ctx: Context, userId: string, kind: Kind, path: string, sha256: string) {
  const file = await open(path, 'r')
  try {
    const { size } = await file.stat()
    assert(size > 0 && size <= (kind === 'video'
      ? 16 * 1024 ** 3
      : 5 * 1024 ** 2), '抖音上传文件大小不合要求')
    const ticket = await authorize(ctx, userId)
    const result = await media(ctx, ticket, kind, { size })
    const node = kind === 'video'
      ? result.InnerUploadAddress?.UploadNodes?.[0]
      : result.UploadAddress
    const target = storage(node, userId)
    const parts = await transfer(ctx, target, kind, file, size, sha256)
    const receipt = await media(ctx, ticket, kind, { sessionKey: target.sessionKey })
    const item = receipt.Results?.[0]
    if (kind === 'cover')
      assert(item?.UriStatus === 2000, '抖音封面入库未成功')
    if (kind === 'video' && item?.VideoMeta?.Size)
      assert(Number(item.VideoMeta.Size) === size, '抖音回执中的视频大小不匹配')
    const id = kind === 'video'
      ? item?.Vid
      : item?.Uri
    assert(typeof id === 'string' && id, '抖音未返回有效素材编号，需核对回执')
    if (kind === 'video' && target.vid)
      assert(id === target.vid, '抖音返回的视频编号不一致')
    return {
      userId,
      kind,
      id,
      sha256,
      size,
      parts,
    }
  }
  finally {
    await file.close()
  }
}
