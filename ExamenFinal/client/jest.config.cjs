module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  moduleNameMapper: {
    '\\.(css|scss)$': 'identity-obj-proxy',
    '^axios$': 'axios/dist/node/axios.cjs',
  },
  testPathIgnorePatterns: ['/node_modules/', '/cypress/'],
  collectCoverageFrom: ['src/**/*.{js,jsx}', '!src/main.jsx', '!src/services/http.js'],
  coverageThreshold: { global: { statements: 70, branches: 60, functions: 70, lines: 70 } },
};
