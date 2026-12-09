/**
 * Copies scanned photos from temporary cache locations (camera / picker output)
 * into the app's private document directory, so history thumbnails keep working
 * after the OS clears caches or the app restarts.
 */
import { Directory, File, Paths } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

const scansDir = () => new Directory(Paths.document, 'scans');

function ensureDir(): Directory {
  const dir = scansDir();
  if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
  return dir;
}

/**
 * Saves a display copy of the photo (max 1280 px, JPEG 0.85) for history and
 * returns its permanent file:// URI. The model never uses this copy.
 */
export async function persistScanImage(sourceUri: string, scanId: string): Promise<string> {
  const dir = ensureDir();
  const rendered = await ImageManipulator.manipulate(sourceUri, { maxWidth: 1280, maxHeight: 1280 }).renderAsync();
  const saved = await rendered.saveAsync({ format: SaveFormat.JPEG, compress: 0.85 });
  const target = new File(dir, `${scanId}.jpg`);
  if (target.exists) target.delete();
  new File(saved.uri).moveSync(target);
  return target.uri;
}

export function deleteScanImage(uri: string): void {
  try {
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch {
    // Already gone. Nothing to clean up.
  }
}

export function deleteAllScanImages(): void {
  const dir = scansDir();
  if (dir.exists) dir.delete();
}

/** Total bytes used by saved scan photos. */
export function getScanImagesSize(): number {
  const dir = scansDir();
  if (!dir.exists) return 0;
  return dir.list().reduce((sum, item) => sum + (item instanceof File ? (item.size ?? 0) : 0), 0);
}
