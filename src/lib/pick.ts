import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { toast } from '../store/toast';

/** Copies a picked file into app storage so it survives cache cleaning. Falls back to the original uri. */
export function keepFile(uri: string, name?: string): string {
  try {
    const ext = (name || uri).split('.').pop()?.split('?')[0] || 'bin';
    const dest = new File(Paths.document, `bbc_${Date.now()}_${Math.floor(Math.random() * 1e4)}.${ext.length > 5 ? 'bin' : ext}`);
    (new File(uri) as any).copy(dest);
    return dest.uri;
  } catch { return uri; }
}

export async function pickImage(): Promise<string | null> {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted && perm.canAskAgain === false) { toast('Photo access is off. Enable it for this app in phone Settings.'); return null; }
  const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.6 });
  if (r.canceled || !r.assets?.[0]) return null;
  return keepFile(r.assets[0].uri, r.assets[0].fileName || undefined);
}
export async function takePhoto(): Promise<string | null> {
  const p = await ImagePicker.requestCameraPermissionsAsync();
  if (!p.granted) { toast('Camera permission is needed to take a photo'); return null; }
  const r = await ImagePicker.launchCameraAsync({ quality: 0.6 });
  if (r.canceled || !r.assets?.[0]) return null;
  return keepFile(r.assets[0].uri);
}
export async function pickDocument(types?: string[]): Promise<{ name: string; size: number; uri: string } | null> {
  const r = await DocumentPicker.getDocumentAsync({ type: types || '*/*', copyToCacheDirectory: true });
  if (r.canceled || !r.assets?.[0]) return null;
  const a = r.assets[0];
  return { name: a.name, size: a.size || 0, uri: keepFile(a.uri, a.name) };
}