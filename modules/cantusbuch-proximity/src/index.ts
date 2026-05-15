import { requireNativeModule } from 'expo';

export type NativeSongBroadcast = {
  slug: string;
  title: string;
};

export type CantusbuchProximityModule = {
  startListening: () => Promise<void>;
  stopListening: () => Promise<void>;
  broadcastSong: (broadcast: NativeSongBroadcast) => Promise<void>;
  getStatus: () => Promise<'available' | 'unavailable' | 'permission-denied'>;
  addListener: (
    eventName: 'CantusbuchProximityEvent',
    listener: (event: unknown) => void,
  ) => { remove: () => void };
};

const nativeModule = requireNativeModule<CantusbuchProximityModule>('CantusbuchProximity');

export const CantusbuchProximity = nativeModule;
