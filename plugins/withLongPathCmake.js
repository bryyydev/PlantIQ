/**
 * Expo config plugin: make Android native (C++) builds work in deep Windows folders.
 *
 * Problem: Android Gradle Plugin defaults to CMake 3.22.1, whose bundled ninja 1.10.2
 * cannot create paths longer than 260 characters. React Native Worklets, Nitro Modules
 * and fast-tflite generate CMake object paths that exceed that, and the build fails with
 * "ninja: error: mkdir(...): No such file or directory".
 *
 * Fix: point Gradle at a newer CMake (3.31.x bundles ninja 1.12.1, which supports long
 * paths when Windows LongPathsEnabled=1). It writes `cmake.dir` to android/local.properties,
 * which applies to every module (app and libraries). Pinning the version only in
 * app/build.gradle would leave library modules on 3.22.1.
 *
 * It runs on every `expo prebuild`, so it survives `--clean`. If the requested CMake is not
 * installed it only prints a warning and leaves the build unchanged.
 *
 * app.json: ["./plugins/withLongPathCmake", { "version": "3.31.6" }]
 */
const fs = require('fs');
const path = require('path');
const { withDangerousMod } = require('expo/config-plugins');

function findSdkDir(projectRoot) {
  const fromEnv = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT;
  if (fromEnv && fs.existsSync(fromEnv)) return fromEnv;
  const local = process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Android', 'Sdk');
  if (local && fs.existsSync(local)) return local;
  const props = path.join(projectRoot, 'android', 'local.properties');
  if (fs.existsSync(props)) {
    const m = fs.readFileSync(props, 'utf8').match(/^sdk\.dir=(.*)$/m);
    if (m) return m[1].replace(/\\:/g, ':').replace(/\\\\/g, '\\');
  }
  return null;
}

/** Forward slashes need no escaping in .properties files and Gradle accepts them on Windows. */
const toProps = (p) => p.replace(/\\/g, '/');

const withLongPathCmake = (config, props = {}) => {
  const version = props.version || '3.31.6';
  if (!/^\d+\.\d+\.\d+$/.test(version)) {
    throw new Error(`withLongPathCmake: invalid CMake version "${version}"`);
  }

  return withDangerousMod(config, [
    'android',
    async (cfg) => {
      const projectRoot = cfg.modRequest.projectRoot;
      const sdk = findSdkDir(projectRoot);
      const cmakeDir = sdk && path.join(sdk, 'cmake', version);
      if (!cmakeDir || !fs.existsSync(path.join(cmakeDir, 'bin'))) {
        console.warn(
          `withLongPathCmake: CMake ${version} not found${sdk ? ` in ${path.join(sdk, 'cmake')}` : ''}. ` +
            'Install it from Android Studio > SDK Manager > SDK Tools > CMake. Leaving the default CMake.',
        );
        return cfg;
      }

      const file = path.join(cfg.modRequest.platformProjectRoot, 'local.properties');
      const lines = fs.existsSync(file)
        ? fs.readFileSync(file, 'utf8').split(/\r?\n/).filter((l) => l && !/^(sdk|cmake)\.dir=/.test(l))
        : [];
      lines.push(`sdk.dir=${toProps(sdk)}`, `cmake.dir=${toProps(cmakeDir)}`);
      fs.writeFileSync(file, lines.join('\n') + '\n');
      return cfg;
    },
  ]);
};

module.exports = withLongPathCmake;
