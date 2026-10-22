// babel-preset-expo (SDK 58) auto-adds react-native-worklets/plugin (Reanimated 4),
// always last. Do NOT add it again manually or it runs twice.
module.exports = function (api) {
  api.cache(true);
  return { presets: ["babel-preset-expo"] };
};
