/** A class the TFLite model can output (one row of assets/data/labels.json). */
export interface DiseaseLabel {
  /** Index in the model's output tensor. */
  index: number;
  /** Stable slug used as a key into disease_information.json. */
  id: string;
  /** Exact label string from the model author's class_indices.json. */
  rawLabel: string;
  plant: string;
  condition: string;
  isHealthy: boolean;
}

export type DiseaseType =
  | 'Fungal'
  | 'Fungal (trunk disease)'
  | 'Bacterial'
  | 'Viral'
  | 'Oomycete (water mold)'
  | 'Pest (mite)'
  | 'Healthy';

export type Severity = 'None' | 'Moderate' | 'High' | 'Very High';

export interface DiseaseInfo {
  pathogen: string | null;
  type: DiseaseType;
  severity: Severity;
  description: string;
  symptoms: string[];
  management: string[];
  prevention: string[];
}

/** Label + offline knowledge-base entry combined. */
export interface Disease extends DiseaseLabel, DiseaseInfo {}

export interface Prediction {
  index: number;
  labelId: string;
  /** Softmax probability in [0, 1] taken directly from the model output. */
  confidence: number;
}

export interface ClassificationResult {
  top: Prediction;
  topK: Prediction[];
  /** Wall-clock time of model.run() in milliseconds. */
  inferenceMs: number;
  /** Time spent decoding + resizing + normalizing the image. */
  preprocessMs: number;
}

export type QualityLevel = 'good' | 'warning' | 'poor';

export interface QualityCheck {
  key: 'resolution' | 'brightness' | 'contrast' | 'sharpness' | 'plant';
  label: string;
  level: QualityLevel;
  detail: string;
}

export interface ImageQualityReport {
  level: QualityLevel;
  checks: QualityCheck[];
  metrics: {
    width: number;
    height: number;
    meanLuma: number;
    contrast: number;
    sharpness: number;
    plantCoverage: number;
  };
}

export type ImageSource = 'camera' | 'gallery';

export interface ScanRecord {
  id: string;
  imageUri: string;
  source: ImageSource;
  labelIndex: number;
  labelId: string;
  plant: string;
  condition: string;
  isHealthy: boolean;
  confidence: number;
  topPredictions: Prediction[];
  inferenceMs: number;
  qualityLevel: QualityLevel;
  createdAt: number;
}
