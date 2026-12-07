const { realpathSync } = require('node:fs');
const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const config = {};

// Match the Windows path casing used when resolving dependency files.
module.exports = mergeConfig(getDefaultConfig(realpathSync.native(__dirname)), config);
