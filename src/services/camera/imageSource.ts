/**
 * Gallery picking and camera capture helpers. Live camera preview lives in the
 * Camera screen (expo-camera); this module wraps the system photo picker.
 */
import * as ImagePicker from 'expo-image-picker';
import type { CameraView } from 'expo-camera';

export interface PickedImage {
  uri: string;
  width: number;
  height: number;
}

/**
 * Opens the system photo picker. On Android 13+ this uses the Photo Picker,
 * which needs no storage permission. Returns null if the user cancels.
 * The built-in crop editor (square) lets the farmer frame a single leaf.
 */
export async function pickFromGallery(): Promise<PickedImage | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 1,
    exif: false,
  });
  if (result.canceled || !result.assets?.[0]) return null;
  const { uri, width, height } = result.assets[0];
  return { uri, width, height };
}

/** Takes a photo with a mounted CameraView. */
export async function captureFromCamera(camera: CameraView): Promise<PickedImage | null> {
  const photo = await camera.takePictureAsync({ quality: 0.9, exif: false, shutterSound: false });
  if (!photo?.uri) return null;
  return { uri: photo.uri, width: photo.width, height: photo.height };
}
