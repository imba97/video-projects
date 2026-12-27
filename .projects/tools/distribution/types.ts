export interface Account {
  id: string
  name: string
}

export interface Context {
  alias: string
  file: string
  env: Record<string, string | undefined>
  request: typeof fetch
}

export interface Metadata {
  title: string
  description: string
  tags: string[]
  options: Record<string, unknown>
}

export interface Cover {
  cover: string
  coverHash: string
  width: number
  height: number
}

export interface Manifest extends Metadata, Cover {
  video: string
  sha256: string
}

export interface Receipt {
  id: string
  state: 'submitted' | 'reviewing' | 'published' | 'private' | 'rejected' | 'unknown'
  url?: string
}

export interface UploadResult {
  filename: string
  cid?: number
  coverUrl: string
  category: number
}

export interface EditPlan {
  before: Record<string, string | number>
  after: Record<string, string | number>
  apply: () => Promise<Receipt>
}

export interface DistributionAdapter {
  id: string
  name: string
  login: (ctx: Context, qrFile?: boolean) => Promise<void>
  account: (ctx: Context) => Promise<Account>
  validate: (manifest: Manifest) => void
  upload: (ctx: Context, manifest: Manifest) => Promise<UploadResult>
  draft?: (ctx: Context, data: Metadata, upload: UploadResult, userId: string) => Promise<{ id: string, title: string, reused: boolean, url: string }>
  publish: (ctx: Context, data: Metadata, upload: UploadResult) => Promise<Receipt>
  status: (ctx: Context, id: string) => Promise<Receipt>
  categories?: (ctx: Context) => Promise<{ id: number, name: string }[]>
  edit?: (ctx: Context, id: string, fields: string[], data: Metadata, image?: Cover) => Promise<EditPlan>
}
