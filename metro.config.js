const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// @react-three/fiber loads three with require(), which picks three.cjs. That
// file calls process.emitWarning, which only exists in Node, so the app crashes
// on a phone. Send every import of three to the ES module instead.
const three = path.join(__dirname, 'node_modules/three/build/three.module.js');

const { resolveRequest } = config.resolver;

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === 'three') {
    return { type: 'sourceFile', filePath: three };
  }
  return (resolveRequest ?? context.resolveRequest)(context, moduleName, platform);
};

module.exports = config;
