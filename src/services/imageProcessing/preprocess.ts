/**
 * Image preprocessing for the plant disease model.
 *
 *   photo ──► center square crop ──► resize 224×224 (native, expo-image-manipulator)
 *         ──► JPEG (quality 1.0) ──► decode to RGB bytes (jpeg-js, pure JS)
 *         ──► float32 NHWC tensor scaled to [0, 1]
 *
 * The square crop keeps the leaf's proportions intact: PlantVillage training
 * images are square, and squashing a 4:3 photo would distort lesion shapes.
 */
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { File } from 'expo-file-system';
// Import only the decoder: the jpeg-js encoder depends on Node's Buffer.
import decodeJpeg from 'jpeg-js/lib/decoder';
import { MODEL_SPEC } from '@/constants/model';
import { pixelsToFloat32Tensor } from '@/utils/tensor';
import { analyzeImageQuality } from '@/utils/imageQuality';
import type { ImageQualityReport } from '@/types';

export interface PreparedImage {
  /** Model input: float32 [1, 224, 224, 3] in [0, 1]. */
  tensor: Float32Array;
  quality: ImageQualityReport;
  /** URI of the 224×224 image actually fed to the model. */
  modelInputUri: string;
  preprocessMs: number;
}

export async function prepareImageForModel(uri: string): Promise<PreparedImage> {
  const start = performance.now();
  const { inputWidth: W, inputHeight: H } = MODEL_SPEC;

  // 1. Load (downsampled while decoding to keep memory low) and read dimensions.
  const source = await ImageManipulator.manipulate(uri, { maxWidth: 2048, maxHeight: 2048 }).renderAsync();
  const { width: srcW, height: srcH } = source;
  const side = Math.min(srcW, srcH);

  // 2. Center-crop to a square, then resize to the model's input size.
  const rendered = await ImageManipulator.manipulate(source)
    .crop({
      originX: Math.floor((srcW - side) / 2),
      originY: Math.floor((srcH - side) / 2),
      width: side,
      height: side,
    })
    .resize({ width: W, height: H })
    .renderAsync();
  const saved = await rendered.saveAsync({ format: SaveFormat.JPEG, compress: 1 });

  // 3. Decode to raw RGB bytes.
  const bytes = await new File(saved.uri).bytes();
  const decoded = decodeJpeg(bytes, { useTArray: true, formatAsRGBA: false });
  if (decoded.width !== W || decoded.height !== H) {
    throw new Error(`Resized image is ${decoded.width}×${decoded.height}, expected ${W}×${H}`);
  }

  // 4. Normalize to the model's [0, 1] float range, and validate quality.
  const tensor = pixelsToFloat32Tensor(decoded.data, W, H, 3, MODEL_SPEC.pixelScale);
  const quality = analyzeImageQuality(decoded.data, W, H, 3, srcW, srcH);

  return { tensor, quality, modelInputUri: saved.uri, preprocessMs: performance.now() - start };
}
