import { useNetworkState } from 'expo-network';

/** Current connectivity. Used only for display; no feature depends on it. */
export function useNetworkStatus() {
  const state = useNetworkState();
  const isOffline = state.isConnected === false || state.isInternetReachable === false;
  return { isOffline, type: state.type };
}
