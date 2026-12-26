// 此模块同时由浏览器和 Node.js 引用，保持无平台依赖。
export const profiles = {
  draft: { width: 1280, height: 720, fps: 15 },
  final: { width: 1920, height: 1080, fps: 30 },
} as const
