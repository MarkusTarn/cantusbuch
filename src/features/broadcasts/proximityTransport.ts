import { NativeEventEmitter, NativeModules, Platform } from 'react-native';

import type {
  BroadcastTransport,
  BroadcastTransportEvent,
  BroadcastTransportStatus,
} from './broadcastTypes';

type NativeProximityBroadcastModule = {
  addListener: (eventName: string) => void;
  removeListeners: (count: number) => void;
  startListening: () => Promise<void>;
  stopListening: () => Promise<void>;
  broadcastSong: (broadcast: { slug: string; title: string }) => Promise<void>;
  getStatus: () => Promise<BroadcastTransportStatus>;
};

const nativeModule = NativeModules.CantusbuchProximity as NativeProximityBroadcastModule | undefined;
const nativeEventEmitter =
  nativeModule && Platform.OS !== 'web' ? new NativeEventEmitter(nativeModule) : null;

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
    if (!nativeEventEmitter) {
      return { remove: () => undefined };
    }

    const subscription = nativeEventEmitter.addListener(
      'CantusbuchProximityEvent',
      (event: BroadcastTransportEvent) => listener(event),
    );

    return { remove: () => subscription.remove() };
  },
};
