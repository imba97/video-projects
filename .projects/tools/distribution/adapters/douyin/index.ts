import type { StagingAdapter } from '../../types.ts'
import { account } from './account.ts'
import { validate } from './form.ts'
import { login } from './login.ts'
import { publish, status, submission } from './publish.ts'
import { stage } from './stage.ts'
import { works } from './works.ts'

export const douyin = {
  id: 'douyin',
  name: '抖音',
  login,
  account,
  works,
  validate,
  stage,
  submission,
  publish,
  status,
} satisfies StagingAdapter
