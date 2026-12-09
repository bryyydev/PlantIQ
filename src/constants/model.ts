/**
 * TensorFlow Lite model specification.
 *
 * Every value below was verified against the actual model file
 * (assets/models/plant_disease.tflite, sha256 ef97f1c4…c04f) with the
 * TensorFlow Lite interpreter, not assumed. See README §"Model analysis".
 *
 *   Input  : serving_default_input_2:0   float32  [1, 224, 224, 3]  (RGB, NHWC)
 *   Output : StatefulPartitionedCall:0   float32  [1, 38]           (softmax probabilities)
 *   Ops    : CONV_2D, DEPTHWISE_CONV_2D, PAD, MEAN, FULLY_CONNECTED, SOFTMAX (MobileNetV2)
 *
 * Preprocessing (from the model card, "common image input" convention):
 *   RGB pixel values scaled to [0, 1]  →  value / 255
 * Validated on PlantVillage images: 12/12 correct with [0,1] scaling,
 * 1/12 with raw [0,255] input.
 */
export const MODEL_SPEC = {
  name: 'rishitdagli/plant-disease (TFLite, MobileNetV2)',
  source: 'https://www.kaggle.com/models/rishitdagli/plant-disease/tfLite',
  license: 'Apache 2.0',
  trainingData: 'PlantVillage (Hughes & Salathé, 2016), ~54,000 leaf images',
  inputWidth: 224,
  inputHeight: 224,
  inputChannels: 3,
  inputShape: [1, 224, 224, 3] as const,
  inputDataType: 'float32' as const,
  outputShape: [1, 38] as const,
  outputDataType: 'float32' as const,
  numClasses: 38,
  /** Multiply each 0–255 channel value by this to get the model's [0, 1] range. */
  pixelScale: 1 / 255,
  topK: 3,
} as const;

/** Below this top-1 probability the result is presented as uncertain. */
export const LOW_CONFIDENCE_THRESHOLD = 0.5;
/** At or above this top-1 probability the result is presented as confident. */
export const HIGH_CONFIDENCE_THRESHOLD = 0.8;
