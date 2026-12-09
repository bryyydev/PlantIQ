/**
 * Offline disease catalogue: model labels joined with the bundled knowledge base.
 * Both JSON files ship inside the app bundle, so this works without internet.
 */
import labelsJson from '../../assets/data/labels.json';
import infoJson from '../../assets/data/disease_information.json';
import type { Disease, DiseaseInfo, DiseaseLabel } from '@/types';
import { MODEL_SPEC } from './model';

const labels = labelsJson.labels as DiseaseLabel[];
const info = infoJson.diseases as Record<string, DiseaseInfo>;

if (labels.length !== MODEL_SPEC.numClasses) {
  throw new Error(
    `labels.json has ${labels.length} labels but the model outputs ${MODEL_SPEC.numClasses} classes`,
  );
}

export const DISEASES: Disease[] = labels.map((label, i) => {
  if (label.index !== i) throw new Error(`labels.json is out of order at position ${i}`);
  const entry = info[label.id];
  if (!entry) throw new Error(`disease_information.json has no entry for "${label.id}"`);
  return { ...label, ...entry };
});

const byId = new Map(DISEASES.map((d) => [d.id, d]));

export const getDiseaseByIndex = (index: number): Disease => {
  const d = DISEASES[index];
  if (!d) throw new Error(`No label for model output index ${index}`);
  return d;
};

export const getDiseaseById = (id: string): Disease | undefined => byId.get(id);

export const DISEASE_DISCLAIMER: string = infoJson.disclaimer;

/** Distinct crops covered by the model, in display order. */
export const SUPPORTED_PLANTS: string[] = Array.from(new Set(DISEASES.map((d) => d.plant))).sort();

export const DISEASE_COUNT = DISEASES.filter((d) => !d.isHealthy).length;
