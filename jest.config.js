const { transformIgnorePatterns } = require('jest-expo/jest-preset');

module.exports = {
  preset: 'jest-expo',
  testMatch: ['**/*.test.{ts,tsx}'],
  clearMocks: true,
  // The first test to open the whole app also waits for Babel.
  testTimeout: 30_000,
  // three only ships ES modules, so Babel has to convert it for Jest.
  moduleNameMapper: { '^three$': '<rootDir>/node_modules/three/build/three.module.js' },
  transformIgnorePatterns: transformIgnorePatterns.map((pattern) =>
    pattern.replace('(?!', '(?!three/|')
  ),
};
