import Constants from 'expo-constants';
import { Platform } from 'react-native';

function hostFromExpo() {
  const hostUri = Constants.expoConfig?.hostUri ?? Constants.linkingUri ?? '';
  const host = hostUri.replace(/^[a-z]+:\/\//, '').split('/')[0]?.split(':')[0];
  return host || 'localhost';
}

export function getApiBase() {
  if (process.env.EXPO_PUBLIC_PARI_API) {
    return process.env.EXPO_PUBLIC_PARI_API;
  }
  if (Platform.OS === 'web') {
    return 'http://localhost:8787';
  }
  return `http://${hostFromExpo()}:8787`;
}

export function getWsBase() {
  return getApiBase().replace(/^http/, 'ws');
}
