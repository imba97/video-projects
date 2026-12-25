import antfu from '@antfu/eslint-config'

const sources = ['.projects/tools/**/*.ts', '.projects/*/scenes/*.ts', '.projects/*/*/scenes/*.ts']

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
    ...sources.map(pattern => `!${pattern}`),
    '**/.cache/',
    '**/tmp/',
    '**/previews/',
    '**/exports/',
    'node_modules/',
    '.git/',
  ],
}, {
  files: sources,
  rules: { 'no-console': 'off' },
})
