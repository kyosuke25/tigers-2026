import js from '@eslint/js'
import globals from 'globals'

export default [
  { ignores: ['dist/**', 'output/**', '.playwright-cli/**'] },
  js.configs.recommended,
  { files: ['src/**/*.js'], languageOptions: { globals: globals.browser } },
]
