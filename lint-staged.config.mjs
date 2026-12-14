export default {
  'apps/web/**/*.{ts,tsx}': [
    () => 'pnpm --filter web typecheck',
    'pnpm --filter web exec eslint --fix --max-warnings=0',
    'pnpm --filter web exec jest --bail --findRelatedTests --passWithNoTests',
    'prettier --write',
  ],
  '**/*.{js,mjs,css,json,md,yml,yaml}': 'prettier --write',
};
