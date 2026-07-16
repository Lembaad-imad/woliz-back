/**
 * Configuration ESLint (flat config, ESLint 9.x).
 * Volontairement minimale pour ne dépendre que du package `eslint` déjà
 * présent dans package.json (pas de plugin additionnel non versionné).
 */
export default [
  {
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'module',
      globals: {
        process: 'readonly',
        console: 'readonly',
        __dirname: 'readonly',
        module: 'writable',
        require: 'readonly',
      },
    },
    rules: {
      'no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      'no-undef': 'error',
      'no-console': 'warn',
    },
  },
  {
    ignores: ['node_modules/**', 'database/migrations/**', 'database/config/**'],
  },
];
