import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

export async function tapHaptic() {
  if (Platform.OS === 'web') {
    return;
  }

  try {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  } catch {
    // Haptics are optional on unsupported devices.
  }
}
