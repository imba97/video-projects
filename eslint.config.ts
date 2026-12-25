import antfu from '@antfu/eslint-config'

export default antfu({
  typescript: true,
  test: {
    overrides: { 'test/no-import-node-test': 'off' },
  },
  markdown: false,
  ignores: [
    '**/*',
    '!**/',
    '!eslint.config.ts',
    '!package.json',
    '!tsconfig.json',
    '!.projects/tools/**/*.ts',
    'node_modules/',
    '.git/',
  ],
}, {
  files: ['.projects/tools/**/*.ts'],
  rules: { 'no-console': 'off' },
})
