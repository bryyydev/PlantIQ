import { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { pickFromGallery } from '@/services/camera/imageSource';
import { useScanStore } from '@/store/useScanStore';
import { ROUTES } from '@/navigation/routes';

/** Opens the photo picker and moves the chosen image to the preview screen. */
export function useGalleryPick({ replace = false } = {}) {
  const router = useRouter();
  const setDraft = useScanStore((s) => s.setDraft);
  const [busy, setBusy] = useState(false);

  const pick = useCallback(async () => {
    if (busy) return;
    setBusy(true);
    try {
      const img = await pickFromGallery();
      if (!img) return;
      setDraft({ ...img, source: 'gallery' });
      if (replace) router.replace(ROUTES.preview);
      else router.push(ROUTES.preview);
    } catch (e) {
      Alert.alert('Could not open photo', (e as Error).message);
    } finally {
      setBusy(false);
    }
  }, [busy, replace, router, setDraft]);

  return { pick, busy };
}
