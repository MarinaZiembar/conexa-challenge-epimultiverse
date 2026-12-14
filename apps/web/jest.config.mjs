const config = {
  displayName: 'web',
  testEnvironment: 'jest-fixed-jsdom',
  testEnvironmentOptions: { customExportConditions: [''] },
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  transformIgnorePatterns: [
    '/node_modules/(?!.*(until-async|next-intl|use-intl|@formatjs|intl-messageformat|icu-minify|three)).+\\.c?js$',
  ],
  testPathIgnorePatterns: ['/node_modules/', '/.next/'],
  moduleNameMapper: {
    '\\.css$': '<rootDir>/test/style-mock.js',
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  transform: {
    '^.+\\.(m?js|jsx|tsx?)$': ['babel-jest', { rootMode: 'upward' }],
  },
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/index.ts',
    '!src/**/*.d.ts',
    '!src/**/*.types.ts',
    '!src/app/**/{layout,page,route}.tsx',
    '!src/app/**/route.ts',
    '!src/app/**/manifest.webmanifest/**',
    '!src/app/fonts/**',
    '!src/sw.ts',
    '!src/proxy.ts',
    '!src/i18n/navigation.ts',
    '!src/shared/lib/reload-page.ts',
  ],
  coverageThreshold: {
    global: { statements: 80, branches: 80, functions: 80, lines: 80 },
    './src/features/episodes/domain/': {
      statements: 100,
      branches: 100,
      functions: 100,
      lines: 100,
    },
  },
};

export default config;
