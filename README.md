# PlantIQ

### Elective 4 (Special Topics in IT), Activity 5: *SmartCrop – On-Device Plant Disease Classification*

Urdaneta City University, College of Information and Technology Education. Instructor: Rey Molano.

PlantIQ is this project's app for the Activity 5 brief "SmartCrop – On-Device Plant Disease Classification": a React Native app that classifies plant diseases with the Kaggle TensorFlow Lite model, fully offline after installation.

| Brief requirement | Where it is in PlantIQ |
| --- | --- |
| Mobile app in Flutter or React Native | React Native (Expo SDK 58, TypeScript) |
| Camera capture and image processing | Camera and Preview screens; `src/services/imageProcessing` (crop, resize 224×224, normalize, quality checks) |
| On-device disease classification | `src/services/tensorflow` running the Kaggle `rishitdagli/plant-disease` TFLite model locally |
| Results display | Results and Scan Details screens (disease, confidence, top-3) |
| (Optional) Actionable guidance | Offline management and prevention guidance for all 38 classes (`assets/data/disease_information.json`) |
| Works offline after installation | No network calls; model, data, history and fonts are all local |
| ZIP of the complete source code | `npm run package:zip` |

> **PlantIQ is a separate app from SmartCrop.** It has its own package ID (`com.plantiq.app`), URL scheme (`plantiq://`), database (`plantiq.db`), icon and design, so both can be installed on the same phone side by side.

**Elective 4 (Special Topics in IT), Activity 5**

PlantIQ is an Android app (React Native + Expo, TypeScript) that lets farmers photograph a plant leaf and identify diseases with a **real TensorFlow Lite model running on the phone**. Classification, the disease library, and scan history all work **offline**. No server, API, or cloud AI is involved.

---

## 1. Features

| Area | What it does |
| --- | --- |
| Splash and onboarding | Branded launch screen that loads the TFLite model into memory, then a 3-step introduction on first run |
| Home dashboard | Scan actions (camera / gallery), recent scans, browse by crop, offline status badge |
| Plant camera | Live preview at the sensor's 4:3 ratio. The highlighted square is exactly the area the model analyzes. Flashlight and gallery shortcut |
| Image preview | Shows the crop the model will see. Runs **image quality checks** (resolution, lighting, contrast, focus, leaf coverage), with retake / change image |
| AI classification | Native TensorFlow Lite inference with a scan-line animation and step indicator |
| Results | Photo, predicted disease, confidence ring, top-3 predictions, low-confidence warning, description, symptoms, management, prevention, *Scan again* |
| Scan history | Saved automatically in SQLite (image path, disease, confidence, top-3, timestamp). Filter, open, delete, persists across restarts |
| Scan details | Full result for any past scan, with delete |
| Disease library | All 38 model classes (26 diseases + 12 healthy references). Search by crop, disease, symptom or pathogen, with crop filter |
| Disease details | Overview, symptoms, management, prevention, model class index, times found in your scans |
| Settings | App info and version, offline information, live model tensor details, storage used, clear history, privacy, replay intro |

---

## 2. The machine learning model

### Source

- **Kaggle:** <https://www.kaggle.com/models/rishitdagli/plant-disease/tfLite> (variation `default`, version 1)
- Author: Rishit Dagli, Apache 2.0. A MobileNetV2 transfer-learning model trained on the **PlantVillage** dataset (Hughes & Salathé, 2016), about 54,000 leaf images.
- File: `assets/models/plant_disease.tflite` (12.95 MB, SHA-256 `ef97f1c425b68c37ec676a5555a4d2da3c36895be86e166e4ab558c65169c04f`)

### Model analysis (Phase 1, verified, not assumed)

The downloaded file was opened with the TensorFlow Lite interpreter (TF 2.22):

| Property | Verified value |
| --- | --- |
| Input tensor | `serving_default_input_2:0`, **float32**, shape **[1, 224, 224, 3]** (NHWC, RGB) |
| Output tensor | `StatefulPartitionedCall:0`, **float32**, shape **[1, 38]** |
| Output type | **Softmax probabilities.** The graph ends in a `SOFTMAX` op and outputs sum to 1.0. The model card calls them "logits", but the converted graph already applies softmax |
| Ops | `CONV_2D`, `DEPTHWISE_CONV_2D`, `PAD`, `MEAN`, `FULLY_CONNECTED`, `SOFTMAX` |
| Preprocessing | RGB values scaled to **[0, 1]** (`pixel / 255`), per the model card's "common image input" convention |
| Labels | Not embedded in the `.tflite` (no metadata). The official mapping is the author's [`class_indices.json`](https://github.com/Rishit-dagli/Greenathon-Plant-AI/releases/download/v0.1.0/class_indices.json), referenced by the model card |

**Normalization check on real PlantVillage leaf images (12 classes):**

| Input scaling | Correct |
| --- | --- |
| `[0, 1]` (used) | **12 / 12** |
| `[-1, 1]` | 12 / 12 |
| `[0, 255]` (no scaling) | 1 / 12 |

The documented `[0, 1]` convention is used. The `[0, 255]` result shows that skipping normalization would make the app give wrong answers.

### Labels (38 classes, output index → class)

| # | Crop | Condition | # | Crop | Condition |
|---|---|---|---|---|---|
| 0 | Apple | Apple Scab | 19 | Bell Pepper | Healthy |
| 1 | Apple | Black Rot | 20 | Potato | Early Blight |
| 2 | Apple | Cedar Apple Rust | 21 | Potato | Late Blight |
| 3 | Apple | Healthy | 22 | Potato | Healthy |
| 4 | Blueberry | Healthy | 23 | Raspberry | Healthy |
| 5 | Cherry | Powdery Mildew | 24 | Soybean | Healthy |
| 6 | Cherry | Healthy | 25 | Squash | Powdery Mildew |
| 7 | Corn | Cercospora / Gray Leaf Spot | 26 | Strawberry | Leaf Scorch |
| 8 | Corn | Common Rust | 27 | Strawberry | Healthy |
| 9 | Corn | Northern Leaf Blight | 28 | Tomato | Bacterial Spot |
| 10 | Corn | Healthy | 29 | Tomato | Early Blight |
| 11 | Grape | Black Rot | 30 | Tomato | Late Blight |
| 12 | Grape | Esca (Black Measles) | 31 | Tomato | Leaf Mold |
| 13 | Grape | Leaf Blight (Isariopsis) | 32 | Tomato | Septoria Leaf Spot |
| 14 | Grape | Healthy | 33 | Tomato | Spider Mites |
| 15 | Orange | Huanglongbing (Citrus Greening) | 34 | Tomato | Target Spot |
| 16 | Peach | Bacterial Spot | 35 | Tomato | Yellow Leaf Curl Virus |
| 17 | Peach | Healthy | 36 | Tomato | Mosaic Virus |
| 18 | Bell Pepper | Bacterial Spot | 37 | Tomato | Healthy |

Healthy classes are handled explicitly: the result shows "Healthy leaf" with care and prevention tips instead of treatment.

### Inference pipeline (`src/services/`)

```
photo (camera / gallery)
  └─ imageProcessing/preprocess.ts
       1. decode, downsampled to ≤2048 px            (expo-image-manipulator, native)
       2. center square crop                          (matches the camera viewfinder)
       3. resize to 224×224                           (native)
       4. JPEG quality 1.0 → raw RGB bytes            (jpeg-js decoder, pure JS)
       5. float32 NHWC tensor, value / 255            (utils/tensor.ts)
       6. image quality report                        (utils/imageQuality.ts)
  └─ tensorflow/modelService.ts
       7. resolve the bundled .tflite to a local file:// URI (expo-asset), load it once,
          and check its input/output dtype and shape against MODEL_SPEC
       8. model.run([Float32 buffer])                 (react-native-fast-tflite → TFLite C++ runtime)
       9. probabilities (softmax only if output isn't already a distribution) → top-3
  └─ scanService.ts
      10. copy photo to app documents, insert record into SQLite
```

**Why expo-asset:** in release builds the model is an Android raw resource, and fast-tflite's Android loader opens models with `java.net.URL(path)`. Passing `require('…tflite')` directly gives a resource name, not a URL, and fails with `MalformedURLException`. `Asset.downloadAsync()` copies the resource to the app cache once and returns a `file://` URI.

If a different model is ever swapped in with other tensor shapes, `modelService` refuses to run it rather than producing wrong predictions.

---

## 3. Technology stack

| Concern | Library (version) |
| --- | --- |
| Framework | Expo SDK 58, React Native 0.88, React 19.3, TypeScript 6 |
| Build | Expo **development build / native build** via `expo prebuild` (CNG). *Expo Go is not supported* because TFLite is a native module |
| TFLite | `react-native-fast-tflite` 3.0.1 (Margelo, TFLite C/C++ core through Nitro Modules) + `react-native-nitro-modules` 0.35.x, configured by its Expo config plugin |
| Navigation | Expo Router 58 (React Navigation underneath): native stack + custom bottom tabs |
| Camera / gallery | `expo-camera`, `expo-image-picker` (Android Photo Picker, no storage permission) |
| Image processing | `expo-image-manipulator`, `jpeg-js` (decoder only) |
| Storage | `expo-sqlite` (scan history), `expo-sqlite/kv-store` (settings), `expo-file-system` (photos) |
| State | Zustand 5 |
| Animation | React Native Reanimated 4 (respects the system "reduce motion" setting) |
| Icons / type | Lucide React Native, Plus Jakarta Sans (bundled, works offline) |

---

## 4. Project structure

```
PlantIQ/
├─ app.json                    Expo config: permissions, plugins (camera, picker, fast-tflite, sqlite …)
├─ metro.config.js             registers .tflite as a bundled asset
├─ assets/
│  ├─ models/plant_disease.tflite      the actual Kaggle model
│  ├─ data/labels.json                 38 labels in model output order
│  ├─ data/class_indices.source.json   author's original mapping (provenance)
│  ├─ data/disease_information.json    offline knowledge base (38 entries)
│  └─ images/, icon.png, splash-icon.png, android-icon-*.png
├─ src/
│  ├─ app/                     Expo Router routes (thin files that render src/screens)
│  ├─ screens/                 the 12 screens
│  ├─ components/              Button, Card, Header, ConfidenceRing/Bar, ScanHistoryItem,
│  │                           LeafLoader, ScanSweep/Viewfinder, DiseaseSection, EmptyState,
│  │                           StatusChip, QualityChecklist, OfflineBadge, ResultView, Logo
│  ├─ navigation/              route map + custom tab bar
│  ├─ services/
│  │  ├─ tensorflow/           model loading + inference
│  │  ├─ imageProcessing/      crop / resize / normalize
│  │  ├─ camera/               picker + capture helpers
│  │  ├─ storage/              SQLite, photo files, settings
│  │  └─ scanService.ts        end-to-end pipeline
│  ├─ hooks/  store/  constants/  utils/  types/  theme/
├─ scripts/
│  ├─ verify-assets.js         model hash + labels/info consistency check
│  ├─ validate_model.py        reference TFLite validation (development)
│  └─ js_preprocess.mts        runs the app's JS preprocessing in Node for validation
└─ tests/ml-utils.test.mts     unit tests (tensor conversion, softmax/top-k, quality checks, labels)
```

Machine learning code lives only in `src/services` and `src/utils`. Screens call `analyzeAndSave()` and never touch tensors.

---

## 5. Setup and running

### Requirements

- Node.js 20+ (tested on 24), npm
- Android Studio with Android SDK (API 36) and NDK 27, JDK 17 (Android Studio's bundled JBR works)
- An Android phone with USB debugging, or an emulator (needs hardware acceleration: install the *Android Emulator hypervisor driver* or enable Windows Hypervisor Platform)

### Install

```bash
npm install
npm run verify:model      # checks the model file and label files
npm test                  # unit tests
```

### Run a development build (Expo Dev Client)

```bash
npx expo run:android      # prebuilds android/, compiles native code (TFLite), installs and starts Metro
npm start                 # later sessions: start Metro for the installed PlantIQ dev build
```

### Preview in Expo Go (UI only, no scanning)

```bash
npm run start:go          # serves exp:// links that Expo Go can open
```

Because `expo-dev-client` is installed, a plain `expo start` serves `exp+plantiq://` links, which only the PlantIQ dev build can open; Expo Go then reports "Can't open this project". In Expo Go the screens, disease library, history and settings work, but scanning shows a notice, since TensorFlow Lite is a native module Expo Go does not include.

### Build a standalone release APK (works fully offline, no Metro needed)

```bash
npx expo prebuild --platform android --clean
cd android
./gradlew assembleRelease            # Windows: gradlew.bat assembleRelease
# → android/app/build/outputs/apk/release/app-release.apk
adb install -r app/build/outputs/apk/release/app-release.apk
```

> **Windows path-length limit:** native C++ modules (Reanimated/Worklets, Nitro, TFLite) generate very long CMake object paths. With the SDK's default CMake 3.22.1 (ninja 1.10) the build fails with `ninja: error: mkdir(...): No such file or directory`. Fix: enable Windows long paths (`LongPathsEnabled = 1`) and use CMake 3.31+ (ninja 1.12, long-path aware). Install it from Android Studio → SDK Manager → SDK Tools → CMake 3.31.6. The project's config plugin `plugins/withLongPathCmake.js` then writes `cmake.dir` into `android/local.properties` on every `expo prebuild`, which applies to all native modules. If that CMake isn't installed, it prints a warning and changes nothing. (`subst` drive mapping does not help, because autolinking resolves real paths.)
>
> On Windows, set `JAVA_HOME` to `C:\Program Files\Android\Android Studio\jbr` first. The release build is signed with the debug keystore, which is fine for testing and grading. Use a real keystore for the Play Store.

### Model file

The model ships in the repo at `assets/models/plant_disease.tflite`. If it is ever missing, download the **TFLite → default → v1** variation from the Kaggle page above (or `https://www.kaggle.com/api/v1/models/rishitdagli/plant-disease/tfLite/default/1/download`), extract `1.tflite`, rename it to `plant_disease.tflite`, place it in `assets/models/`, and run `npm run verify:model`.

---

## 6. Offline-first design

- The model is bundled in the APK as an asset and loaded from local storage by the native runtime.
- Labels and disease information are JSON compiled into the JS bundle.
- Scan history is stored in SQLite; photos are copied into the app's private document directory.
- Fonts are bundled. The app makes **no network requests**, has no analytics, and needs no account.
- The network badge on Home only tells the user whether they are offline. No feature depends on connectivity.

**Airplane-mode test:** install the APK → enable airplane mode → launch → scan → result, library and history all work.

---

## 7. Testing

### Automated checks

| Test | Result |
| --- | --- |
| Model tensor specs read with the TFLite interpreter | input float32 [1,224,224,3], output float32 [1,38], softmax |
| Label order and normalization on real PlantVillage images | 12/12 correct with [0,1] |
| **App's own JS preprocessing** (jpeg-js + `pixelsToFloat32Tensor`) fed to the reference interpreter (`scripts/js_preprocess.mts` → `scripts/validate_model.py`) | **12/12 correct**, confidences 52–100% |
| Quality checks calibrated on clean vs. degraded images | All clean images pass. Blurred, dark and non-leaf images are flagged "poor" (a blurred healthy tomato leaf is otherwise misread as Target Spot at 88%) |
| `npm test` (11 unit tests) | 11 passed; Node prints a non-fatal module-type performance warning |
| `npx expo-doctor`, `npx expo install --check` | 20/20 checks passed; dependencies are up to date |
| `npx tsc --noEmit`, `npm run lint` | pass |
| `npm run verify:model` | model hash, 38 labels and disease data verified |
| `./gradlew assembleDebug` | Build successful; APK installation and device launch not tested |
| `./gradlew assembleRelease` | Build successful; APK uses debug signing and was not installed on a device |
| `npm run start:go`, `npm start` | Metro returned HTTP 200 and compiled the Android bundle; opening on a device was not tested |

Build and bundler checks do not replace the physical-device checklist below. Camera, gallery, inference, persistence and airplane-mode behavior still need to be verified on an Android device.

**Re-running the model and pipeline validation** (needs Python 3.11 with `tensorflow-cpu pillow numpy`):

```bash
python scripts/validate_model.py prepare assets/models/plant_disease.tflite test-images work   # prints tensor specs, builds 224×224 inputs
node   scripts/js_preprocess.mts work/jpeg work/tensors                                          # the app's own JS preprocessing
python scripts/validate_model.py check   assets/models/plant_disease.tflite assets/data/labels.json work   # → "JS-preprocessed accuracy: 12/12"
```

### Privacy hardening in the APK

Transitive libraries tried to add permissions the app doesn't need, so `app.json` blocks them. `READ_PHONE_STATE` is implied by the LiteRT GPU library's old manifest, and the install-referrer permission comes from Play Services. expo-camera is built from source with `barcodeScannerEnabled: false`, and `plugins/withNoDocumentScanner.js` sets `expo.camera.document-scanner-enabled=false` (expo-camera's plugin has no option for it), so Google ML Kit (barcode and document scanning) and its telemetry transport are not bundled. The final APK requests only `CAMERA`, plus `INTERNET`/network-state, which React Native's dev tooling and `expo-network` (offline badge) declare. No code makes network requests.

### Manual device checklist

- [ ] Camera capture: permission prompt, flashlight, capture → preview
- [ ] Gallery upload: picker, square crop editor → preview
- [ ] Quality checks: try a dark / blurry / non-leaf photo and confirm warnings show
- [ ] Disease classification: tomato late blight, potato early blight, corn rust, etc.
- [ ] Healthy classification: healthy tomato / potato leaf shows "Healthy leaf"
- [ ] History: result saved, survives app restart, delete one, clear all
- [ ] Library: search "spots", filter "Tomato", open details
- [ ] **Airplane mode**: repeat the whole scan flow
- [ ] Performance: inference time is shown on the result photo badge

### Known limitations

- The model was trained on PlantVillage lab photos (single leaf, plain background). Field photos with busy backgrounds can lower confidence. The app warns when confidence is under 50% and recommends a retake.
- It only knows the 14 crops listed. A leaf from another crop is still forced into one of the 38 classes, so the low-confidence warning and leaf-coverage check matter.
- Guidance in the library is general educational information. Farmers should confirm with local extension services.

---

## 8. Submission (ZIP for Google Classroom)

```bash
npm run package:zip
```

This creates `../PlantIQ-Activity5-SmartCrop.zip` with the source, assets, model and README. It leaves out repository history (`.git/`) and regenerable folders (`node_modules/`, `android/`, `ios/`, `.expo/`); `npm install` and `npx expo prebuild --platform android` recreate the native project. Attach the release APK separately if your instructor wants an installable build.

---

## 9. Credits

- Model: Rishit Dagli, *plant-disease* (Kaggle / TF Hub), Apache 2.0
- Dataset: Hughes, D. P., & Salathé, M. (2016). *An open access repository of images on plant health to enable the development of mobile disease diagnostics.* arXiv:1511.08060
- Typeface: Plus Jakarta Sans (SIL Open Font License)
