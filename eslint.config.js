import js from '@eslint/js'
import hooks from 'eslint-plugin-react-hooks'
import ts from 'typescript-eslint'

export default ts.config(
  { ignores: ['dist', 'public', 'vendor', 'src/chess/shared', 'src/chess/engineWorker.ts'] },
  js.configs.recommended, ...ts.configs.recommended,
  { files: ['src/**/*.{ts,tsx}'], plugins: { 'react-hooks': hooks }, rules: { 'react-hooks/rules-of-hooks': 'error', 'react-hooks/exhaustive-deps': 'error' } },
  { files: ["scripts/**", "training/**"], languageOptions: { globals: { console: 'readonly', URL: 'readonly', fetch: 'readonly', process: 'readonly', Buffer: 'readonly' } } },
)
