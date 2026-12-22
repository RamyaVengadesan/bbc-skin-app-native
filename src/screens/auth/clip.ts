import * as ExpoClipboard from 'expo-clipboard';
import { toast } from '../../store/toast';
export const Clipboard = async (t: string) => { try { await ExpoClipboard.setStringAsync(t); toast('Copied'); } catch { toast(t); } };
