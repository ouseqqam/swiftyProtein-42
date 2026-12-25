// `npm run test:live` downloads every ligand from RCSB. Kept apart because it needs the network.
module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/*.live.ts'],
  transform: { '\\.[jt]sx?$': ['babel-jest', { presets: ['babel-preset-expo'] }] },
};
