import type { Manifest, Metadata } from '../../types.ts'
import assert from 'node:assert/strict'
import { statSync } from 'node:fs'

export function validate(data: Manifest) {
  const { title, description, tags, options } = data
  assert(title.trim() && !/[\r\n#@]/.test(title) && [...title].length <= 30, '抖音标题请用 30 字以内纯文本，话题写入标签')
  assert(tags.length <= 5 && tags.every(t => /^[\p{L}\p{N}_]+$/u.test(t)), '抖音请配置最多 5 个不带空格和 # 的话题')
  assert([
    ...description + tags.map(t => ` #${t}`).join(''),
  ].length <= 1000, '请精简抖音简介和话题')
  assert(Object.keys(options).every(key => ['declaration', 'mixId'].includes(key)), '存在不支持的抖音表单参数')
  assert(options.declaration === undefined || options.declaration === 'aigc', '请核对抖音作者声明')
  assert(options.mixId === undefined || (typeof options.mixId === 'string' && /^[1-9]\d{0,19}$/.test(options.mixId)), '抖音合集 ID 须为数字字符串')
  assert(statSync(data.cover).size <= 5 * 1024 ** 2, '抖音封面请控制在 5 MB 以内')
  assert(statSync(data.video).size <= 16 * 1024 ** 3, '抖音视频超过 16 GB')
}

// 标题与简介分开显示。话题同时记录相对完整文本和相对简介的 UTF-16 下标。
export function form(data: Metadata & Pick<Manifest, 'width' | 'height'>, videoId: string, coverUri: string) {
  const title = data.title.trim()
  const offset = title.length + 1
  let caption = data.description.trim()
  const topics = data.tags.map((tag, index) => {
    caption += index === 0
      ? '\n'
      : ' '
    const start = caption.length
    caption += `#${tag}`
    return {
      type: 1,
      hashtag_name: tag,
      hashtag_id: 0,
      user_id: '',
      start: offset + start,
      end: offset + caption.length,
      caption_start: start,
      caption_end: caption.length,
    }
  })
  return {
    common: {
      video_id: videoId,
      item_title: title,
      caption,
      text: `${title} ${caption}`,
      text_extra: JSON.stringify(topics),
      challenges: '[]',
      activity: '[]',
      mentions: '[]',
      hashtag_source: topics.map(() => 'search').join('/'),
      visibility_type: 0,
      timing: 0,
    },
    cover: {
      poster: coverUri,
      poster_delay: 0,
      custom_cover_image_width: data.width,
      custom_cover_image_height: data.height,
    },
    declare: data.options.declaration
      ? {
          user_declare_info: JSON.stringify({ choose_value: data.options.declaration }),
        }
      : undefined,
    mix: data.options.mixId
      ? { mix_id: data.options.mixId }
      : undefined,
  }
}
