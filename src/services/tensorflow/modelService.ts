/**
 * On-device TensorFlow Lite inference.
 *
 * The .tflite file is bundled in the app (assets/models) and executed by the native
 * TensorFlow Lite C++ runtime through react-native-fast-tflite. No network call is
 * made at any point: classification works in airplane mode.
 */
import { Asset } from 'expo-asset';
import { isRunningInExpoGo } from 'expo';
import { TurboModuleRegistry } from 'react-native';
import type { TfliteModel } from 'react-native-fast-tflite';
import { MODEL_SPEC } from '@/constants/model';
import { getDiseaseByIndex } from '@/constants/diseases';
import { toProbabilities, topK } from '@/utils/tensor';
import type { ClassificationResult, Prediction } from '@/types';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const MODEL_ASSET = require('../../../assets/models/plant_disease.tflite');

type FastTflite = typeof import('react-native-fast-tflite');

/** True when running inside the Expo Go client app (not a PlantIQ build). */
export const isExpoGo = isRunningInExpoGo();

export const EXPO_GO_MESSAGE =
  'On-device AI is not available in Expo Go. Install the PlantIQ development build (npx expo run:android) or the PlantIQ APK.';

/**
 * fast-tflite is loaded lazily. Its native module (Nitro) exists only in a PlantIQ
 * development build or APK, not in Expo Go.
 *
 * The native module is checked BEFORE requiring the package. A try/catch around require()
 * is not enough: in development Metro runs module initialization inside React Native's
 * ErrorUtils guard, which reports the exception as a red error and makes require() return
 * undefined instead of throwing. TurboModuleRegistry.get() returns null for a missing
 * module without throwing, so the app can show a clear message and keep the library,
 * history and settings working.
 */
function getFastTflite(): FastTflite {
  if (isExpoGo) throw new Error(EXPO_GO_MESSAGE);
  if (TurboModuleRegistry.get('NitroModules') == null) {
    throw new Error(
      'The TensorFlow Lite native module is missing from this build. Rebuild the app with npx expo run:android.',
    );
  }
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const mod = require('react-native-fast-tflite') as FastTflite | undefined;
  if (!mod?.loadTensorflowModel) {
    throw new Error('The TensorFlow Lite module failed to initialize. Rebuild the app with npx expo run:android.');
  }
  return mod;
}

let model: TfliteModel | null = null;
let loading: Promise<TfliteModel> | null = null;

const sameShape = (a: readonly number[], b: readonly number[]) =>
  a.length === b.length && a.every((v, i) => v === b[i]);

/**
 * Fails loudly if the bundled model does not match the specification the
 * preprocessing code was written for, instead of producing wrong predictions.
 */
function assertModelMatchesSpec(m: TfliteModel): void {
  const input = m.inputs[0];
  const output = m.outputs[0];
  if (!input || !output) throw new Error('Model has no input or output tensor');
  if (input.dataType !== MODEL_SPEC.inputDataType || !sameShape(input.shape, MODEL_SPEC.inputShape)) {
    throw new Error(
      `Unexpected model input ${input.dataType} [${input.shape}], expected ${MODEL_SPEC.inputDataType} [${MODEL_SPEC.inputShape}]`,
    );
  }
  if (output.dataType !== MODEL_SPEC.outputDataType || !sameShape(output.shape, MODEL_SPEC.outputShape)) {
    throw new Error(
      `Unexpected model output ${output.dataType} [${output.shape}], expected ${MODEL_SPEC.outputDataType} [${MODEL_SPEC.outputShape}]`,
    );
  }
}

/**
 * Resolves the bundled model to a local file:// URI.
 *
 * In release builds Metro embeds the model as an Android raw resource, and
 * Image.resolveAssetSource() returns its resource name ("assets_models_plant_disease"),
 * not a URL. fast-tflite's Android loader reads models with java.net.URL(path), so passing
 * the require() id directly throws MalformedURLException in release. expo-asset copies the
 * resource to the app's cache directory and returns a file:// URI. In development it
 * downloads the file from Metro once. Either way the model is then read from local storage.
 */
async function resolveModelUri(): Promise<string> {
  const asset = Asset.fromModule(MODEL_ASSET);
  await asset.downloadAsync();
  if (!asset.localUri) throw new Error('The bundled model file could not be prepared.');
  return asset.localUri;
}

/** Loads the model once and reuses it. Safe to call concurrently. */
export function loadModel(): Promise<TfliteModel> {
  if (model) return Promise.resolve(model);
  if (!loading) {
    // Check the native runtime first, so Expo Go fails fast instead of downloading the model.
    loading = Promise.resolve()
      .then(() => {
        const tflite = getFastTflite();
        return resolveModelUri().then((url) => tflite.loadTensorflowModel({ url }, []));
      })
      .then((m) => {
        assertModelMatchesSpec(m);
        model = m;
        return m;
      })
      .catch((e) => {
        loading = null;
        throw e;
      });
  }
  return loading;
}

export const isModelLoaded = () => model !== null;

/** Tensor details as reported by the native runtime, shown on the Settings screen. */
export function getLoadedModelInfo() {
  if (!model) return null;
  const { inputs, outputs, delegates } = model;
  return { inputs, outputs, delegates };
}

/**
 * Runs the model on a preprocessed input tensor.
 * @param input float32 NHWC tensor of length 224*224*3, values in [0, 1].
 */
export async function classify(input: Float32Array, preprocessMs: number): Promise<ClassificationResult> {
  const expected = MODEL_SPEC.inputWidth * MODEL_SPEC.inputHeight * MODEL_SPEC.inputChannels;
  if (input.length !== expected) {
    throw new Error(`Input tensor has ${input.length} values, expected ${expected}`);
  }
  const m = await loadModel();

  // The native side reads the whole ArrayBuffer, so pass an exact-size slice.
  const buffer =
    input.byteOffset === 0 && input.byteLength === input.buffer.byteLength
      ? (input.buffer as ArrayBuffer)
      : (input.buffer.slice(input.byteOffset, input.byteOffset + input.byteLength) as ArrayBuffer);

  const start = performance.now();
  const outputs = await m.run([buffer]);
  const inferenceMs = performance.now() - start;

  const raw = new Float32Array(outputs[0]);
  if (raw.length !== MODEL_SPEC.numClasses) {
    throw new Error(`Model returned ${raw.length} scores, expected ${MODEL_SPEC.numClasses}`);
  }
  const probabilities = toProbabilities(raw);

  const ranked: Prediction[] = topK(probabilities, MODEL_SPEC.topK).map(({ index, value }) => ({
    index,
    labelId: getDiseaseByIndex(index).id,
    confidence: value,
  }));

  return { top: ranked[0], topK: ranked, inferenceMs, preprocessMs };
}
