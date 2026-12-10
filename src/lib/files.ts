import { Directory, File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import * as Sharing from 'expo-sharing';
import { suppressLock } from './lock';

function receiptsDir() {
  const d = new Directory(Paths.document, 'receipts');
  d.create({ intermediates: true, idempotent: true });
  return d;
}

/** Ambil foto struk dari kamera atau galeri, salin ke penyimpanan app. */
export async function pickReceipt(source: 'camera' | 'library'): Promise<string | null> {
  suppressLock();
  if (source === 'camera') {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) return null;
  }
  const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.6, allowsEditing: false };
  const res = source === 'camera' ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
  if (res.canceled || !res.assets?.length) return null;
  const src = new File(res.assets[0].uri);
  const ext = (res.assets[0].uri.split('.').pop() || 'jpg').split('?')[0].slice(0, 4);
  const dest = new File(receiptsDir(), `struk-${Date.now()}.${ext}`);
  src.copySync(dest);
  return dest.uri;
}

export function deleteReceipt(uri: string | null | undefined) {
  if (!uri) return;
  try {
    const f = new File(uri);
    if (f.exists) f.delete();
  } catch {
    // abaikan
  }
}

/** Tulis teks ke cache lalu buka lembar bagikan. */
export async function shareText(filename: string, content: string, mimeType: string) {
  const f = new File(Paths.cache, filename);
  if (f.exists) f.delete();
  f.create();
  f.writeSync(content);
  suppressLock();
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(f.uri, { mimeType, dialogTitle: filename });
  }
  return f.uri;
}
