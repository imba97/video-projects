// 隔离 Linux 测试的终端节选。每行和旁注的时间均相对本镜起点。
export type Cue = [time: number, text: string]
export type Note = [time: number, heading: string, detail: string, focus?: string]
export interface Take {
  seconds: number
  title: string
  screens: [number, string, Cue[]][]
  notes: Note[]
}

export const laptop = '笔记本'
export const ssh = 'A   普通 SSH   /   remote-home'
export const hobo = 'B   Hobo   /   remote-home'
export const key = '7D5FF4EDCA9C4470C7AB559C9FBD49D7437774C3'
export const next = 'AE03CF17093B15551201E301954FD25749EC1747'
export const collect = '$ hobo collect --ssh-public .ssh/gitkey.pub'
export const apply = '$ hobo deploy remote-home --apply'
export const connect = '$ hobo connect remote-home --agent --gpg'
export const email = '$ git config user.email'
export const mail = 'pilot@example.org'
