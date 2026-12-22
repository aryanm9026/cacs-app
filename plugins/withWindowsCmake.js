const { withGradleProperties } = require("expo/config-plugins");

module.exports = function withWindowsCmake(config) {
  if (process.platform !== "win32") return config;
  return withGradleProperties(config, (project) => {
    // Android's default CMake 3.22 ships a Ninja binary with a 260-character path limit.
    const key = "android.cmakeVersion";
    if (!project.modResults.some((entry) => entry.key === key)) {
      project.modResults.push({ type: "property", key, value: "4.1.2" });
    }
    return project;
  });
};
