const createExpoWebpackConfigAsync = require('@expo/webpack-config');
const path = require('path');

module.exports = async function (env, argv) {
  const config = await createExpoWebpackConfigAsync(env, argv);

  const rootNodeModules = path.resolve(__dirname, '../node_modules');

  config.resolve = config.resolve || {};
  config.resolve.alias = Object.assign({}, config.resolve.alias, {
    'react-native/Libraries/Image/AssetRegistry': require.resolve('react-native-web/dist/modules/AssetRegistry'),
    'react': path.resolve(rootNodeModules, 'react'),
    'react-dom': path.resolve(rootNodeModules, 'react-dom'),
  });

  return config;
};
