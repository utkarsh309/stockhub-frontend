module.exports = {
  preset: 'jest-preset-angular',
  setupFilesAfterEnv: ['<rootDir>/setup-jest.ts'],
  testEnvironment: 'jsdom',
  testMatch: ['**/__tests__/**/*.spec.ts'],
  transform: {
    '^.+\\.(ts|mjs|js|html)$': [
      'jest-preset-angular',
      {
        tsconfig: '<rootDir>/tsconfig.spec.json',
        stringifyContentPathRegex: '\\.(html|svg)$',
      },
    ],
  },
  moduleFileExtensions: ['ts', 'html', 'js', 'json', 'mjs'],
  coverageDirectory: 'coverage',

  // ── Report formats ────────────────────────────────────────────────────────
  coverageReporters: [
    'html',       // → coverage/index.html  (visual report)
    'lcov',       // → coverage/lcov.info   (for CI tools like SonarQube)
    'text',       // → terminal table
    'text-summary' // → brief summary at end
  ],

  collectCoverageFrom: [
    'src/app/core/guards/auth.guard.ts',
    'src/app/core/interceptors/jwt.interceptor.ts',
    'src/app/core/services/auth.service.ts',
    'src/app/services/alert.service.ts',
    'src/app/services/product.service.ts',
    'src/app/services/stock.service.ts',
    'src/app/services/supplier.service.ts',
    'src/app/services/warehouse.service.ts',
    'src/app/services/purchase.service.ts',
    'src/app/shared/pipes/role.pipe.ts',
  ],

  coverageThreshold: {
    global: {
      statements: 90,
      branches: 65,
      functions: 90,
      lines: 90,
    },
    './src/app/core/guards/auth.guard.ts': {
      statements: 100,
      branches: 100,
      functions: 100,
      lines: 100,
    },
    './src/app/core/interceptors/jwt.interceptor.ts': {
      statements: 100,
      branches: 100,
      functions: 100,
      lines: 100,
    },
    './src/app/shared/pipes/role.pipe.ts': {
      statements: 100,
      branches: 100,
      functions: 100,
      lines: 100,
    },
  },
};