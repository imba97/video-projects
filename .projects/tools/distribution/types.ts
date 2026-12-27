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

export interface WorkPage {
  account: Account
  items: { id: string, title: string, createdAt?: number }[]
  nextCursor: string | null
  total?: number
}

export interface AccountAdapter {
  id: string
  name: string
  login: (ctx: Context, qrFile?: boolean) => Promise<void>
  account: (ctx: Context) => Promise<Account>
  works?: (ctx: Context, count: number, cursor: string) => Promise<WorkPage>
  categories?: (ctx: Context) => Promise<{ id: number, name: string }[]>
}

export interface MediaAdapter extends AccountAdapter {
  validate: (manifest: Manifest) => void
}

export interface StagedUpload {
  videoId: string
  coverUri: string
  width: number
  height: number
  formHash: string
}

export interface StagingAdapter extends MediaAdapter {
  stage: (ctx: Context, manifest: Manifest, user: Account, dir: string, replace: boolean) => Promise<{
    uploaded: StagedUpload
    reused: boolean
    preview: string
    parts: number
    duration: number
  }>
  submission: (data: Metadata, uploaded: StagedUpload) => object
  publish: (ctx: Context, item: object, userId: string) => Promise<Receipt>
  status: (ctx: Context, id: string) => Promise<Receipt>
}

export type PublishingAdapter = DistributionAdapter | StagingAdapter

export interface DistributionAdapter extends MediaAdapter {
  upload: (ctx: Context, manifest: Manifest) => Promise<UploadResult>
  draft?: (ctx: Context, data: Metadata, upload: UploadResult, userId: string) => Promise<{ id: string, title: string, reused: boolean, url: string }>
  publish: (ctx: Context, data: Metadata, upload: UploadResult) => Promise<Receipt>
  status: (ctx: Context, id: string) => Promise<Receipt>
  edit?: (ctx: Context, id: string, fields: string[], data: Metadata, image?: Cover) => Promise<EditPlan>
}
