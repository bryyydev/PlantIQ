/**
 * End-to-end scan pipeline: preprocessed tensor → TFLite inference → persist photo
 * → save the record to SQLite. UI code calls this; it never touches the model directly.
 */
import { classify } from './tensorflow/modelService';
import { persistScanImage } from './storage/imageStore';
import { insertScan } from './storage/database';
import { getDiseaseByIndex } from '@/constants/diseases';
import { createId } from '@/utils/format';
import type { ClassificationResult, ImageQualityReport, ImageSource, ScanRecord } from '@/types';

export interface AnalyzeInput {
  sourceUri: string;
  source: ImageSource;
  tensor: Float32Array;
  quality: ImageQualityReport;
  preprocessMs: number;
}

export interface AnalyzeOutput {
  record: ScanRecord;
  result: ClassificationResult;
}

export async function analyzeAndSave(input: AnalyzeInput): Promise<AnalyzeOutput> {
  const result = await classify(input.tensor, input.preprocessMs);
  const disease = getDiseaseByIndex(result.top.index);

  const id = createId();
  const imageUri = await persistScanImage(input.sourceUri, id);

  const record: ScanRecord = {
    id,
    imageUri,
    source: input.source,
    labelIndex: disease.index,
    labelId: disease.id,
    plant: disease.plant,
    condition: disease.condition,
    isHealthy: disease.isHealthy,
    confidence: result.top.confidence,
    topPredictions: result.topK,
    inferenceMs: result.inferenceMs,
    qualityLevel: input.quality.level,
    createdAt: Date.now(),
  };
  await insertScan(record);
  return { record, result };
}
