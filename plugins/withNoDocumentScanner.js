/**
 * Turns off expo-camera's document scanner on Android.
 *
 * expo-camera (SDK 58) adds Google Play services ML Kit Document Scanner unless the Gradle
 * property `expo.camera.document-scanner-enabled` is "false". Its config plugin only exposes
 * the barcode scanner switch, so this sets the document scanner one. PlantIQ never scans
 * documents, and dropping the dependency keeps Google ML Kit out of the APK.
 */
const { withGradleProperties } = require('expo/config-plugins');

const KEY = 'expo.camera.document-scanner-enabled';

module.exports = function withNoDocumentScanner(config) {
  return withGradleProperties(config, (cfg) => {
    cfg.modResults = cfg.modResults.filter((item) => !(item.type === 'property' && item.key === KEY));
    cfg.modResults.push({ type: 'property', key: KEY, value: 'false' });
    return cfg;
  });
};
