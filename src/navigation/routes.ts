/**
 * Route map. Expo Router files in src/app/ are thin wrappers that render the
 * screens in src/screens/; this file documents how they connect.
 *
 *  /                     Splash screen        → screens/SplashScreen
 *  /onboarding           Onboarding           → screens/OnboardingScreen
 *  /(tabs)/home          Home dashboard       → screens/HomeScreen
 *  /(tabs)/library       Disease library      → screens/LibraryScreen
 *  /(tabs)/history       Scan history         → screens/HistoryScreen
 *  /(tabs)/settings      Settings             → screens/SettingsScreen
 *  /scan/camera          Plant camera         → screens/CameraScreen
 *  /scan/preview         Image preview        → screens/PreviewScreen
 *  /scan/analyzing       AI classification    → screens/AnalyzingScreen
 *  /scan/result?id=      Detection results    → screens/ResultScreen
 *  /history/[id]         Scan details         → screens/ScanDetailsScreen
 *  /library/[id]         Disease details      → screens/DiseaseDetailsScreen
 */
export const ROUTES = {
  splash: '/',
  onboarding: '/onboarding',
  home: '/home',
  library: '/library',
  history: '/history',
  settings: '/settings',
  camera: '/scan/camera',
  preview: '/scan/preview',
  analyzing: '/scan/analyzing',
  result: '/scan/result',
} as const;
