import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    rules: {
      // `motion` and `Tag` are only used as <motion.div> / <Tag>, which this
      // config's no-unused-vars does not see.
      'no-unused-vars': ['error', { varsIgnorePattern: '^([A-Z_]|motion$|Tag$)', argsIgnorePattern: '^(_|Tag$)', destructuredArrayIgnorePattern: '^_', ignoreRestSiblings: true }],
    },
  },
  {
    // Server code (Vercel functions) and the dev server config run on Node.
    files: ['api/**/*.js', 'vite.config.js', 'shared/**/*.js'],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
])
