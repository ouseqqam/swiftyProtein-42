const { defineConfig } = require('eslint/config');
const expo = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expo,
  { ignores: ['dist/*', 'android/*', 'ios/*', '.expo/*'] },
  // The 3D elements are three.js objects, whose properties are not DOM attributes.
  { files: ['src/components/Molecule.tsx'], rules: { 'react/no-unknown-property': 'off' } },
]);
