const config = {
  '{apps,packages}/**/*.{ts,tsx}': [
    () => 'pnpm typecheck',
    'eslint --fix --max-warnings=0',
    'jest --bail --findRelatedTests --passWithNoTests',
    'prettier --write',
  ],
  '**/*.{js,mjs,css,json,md,yml,yaml,html}': 'prettier --write',
};

export default config;
