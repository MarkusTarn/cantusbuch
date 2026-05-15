import { requireNativeModule } from 'expo';
import { Platform } from 'react-native';

import type {
  BroadcastTransport,
  BroadcastTransportEvent,
  BroadcastTransportSubscription,
  BroadcastTransportStatus,
} from './broadcastTypes';

type NativeProximityBroadcastModule = {
  startListening: () => Promise<void>;
  stopListening: () => Promise<void>;
  broadcastSong: (broadcast: { slug: string; title: string }) => Promise<void>;
  getStatus: () => Promise<BroadcastTransportStatus>;
  addListener: (
    eventName: 'CantusbuchProximityEvent',
    listener: (event: BroadcastTransportEvent) => void,
  ) => BroadcastTransportSubscription;
};

const getNativeModule = () => {
  if (Platform.OS === 'web') return null;

  try {
    return requireNativeModule<NativeProximityBroadcastModule>('CantusbuchProximity');
  } catch {
    return null;
  }
};

const nativeModule = getNativeModule();

export const proximityTransport: BroadcastTransport = {
  async startListening() {
    if (!nativeModule) return;
    await nativeModule.startListening();
  },
  async stopListening() {
    if (!nativeModule) return;
    await nativeModule.stopListening();
  },
  async broadcastSong(broadcast) {
    if (!nativeModule) {
      throw new Error('Nearby broadcast is not available in this build.');
    }

    await nativeModule.broadcastSong(broadcast);
  },
  async getStatus() {
    if (!nativeModule || Platform.OS === 'web') return 'unavailable';
    return nativeModule.getStatus();
  },
  subscribe(listener) {
    if (!nativeModule) {
      return { remove: () => undefined };
    }

    const subscription = nativeModule.addListener(
      'CantusbuchProximityEvent',
      (event: BroadcastTransportEvent) => listener(event),
    );

    return { remove: () => subscription.remove() };
  },
};
