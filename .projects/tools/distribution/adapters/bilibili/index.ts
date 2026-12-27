import type { DistributionAdapter } from '../../types.ts'
import { account } from './account.ts'
import { categories } from './api/categories.ts'
import { draft } from './draft.ts'
import { edit } from './edit.ts'
import { login } from './login.ts'
import { publish } from './publish.ts'
import { status } from './status.ts'
import { upload } from './upload.ts'
import { validate } from './validate.ts'

export const bilibili = {
  id: 'bilibili',
  name: '哔哩哔哩',
  account,
  categories,
  draft,
  edit,
  login,
  publish,
  status,
  upload,
  validate,
} satisfies DistributionAdapter
