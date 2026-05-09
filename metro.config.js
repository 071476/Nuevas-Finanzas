const { getDefaultConfig } = require('expo/metro-config');
const config = getDefaultConfig(__dirname);
config.watchFolders = [__dirname + '/src'];
config.resolver.blockList = [/node_modules\/react-native\/ReactAndroid\/.*/, /node_modules\/react-native\/ReactCommon\/.*/];
module.exports = config;
