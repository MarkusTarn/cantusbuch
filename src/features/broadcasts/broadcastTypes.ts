export const BROADCAST_TTL_MS = 5 * 60 * 1000;

export type SongBroadcast = {
  id: string;
  slug: string;
  title: string;
  receivedAt: number;
  expiresAt: number;
};

export type IncomingSongBroadcast = {
  id?: string;
  slug: string;
  title: string;
  receivedAt?: number;
};

export type BroadcastTransportStatus = 'available' | 'unavailable' | 'permission-denied';

export type BroadcastTransportError = {
  code: string;
  message: string;
};

export type BroadcastTransportEvent =
  | { type: 'broadcast'; broadcast: IncomingSongBroadcast }
  | { type: 'status'; status: BroadcastTransportStatus }
  | { type: 'error'; error: BroadcastTransportError };

export type BroadcastTransportSubscription = {
  remove: () => void;
};

export type BroadcastTransport = {
  startListening: () => Promise<void>;
  stopListening: () => Promise<void>;
  broadcastSong: (broadcast: { slug: string; title: string }) => Promise<void>;
  getStatus: () => Promise<BroadcastTransportStatus>;
  subscribe: (listener: (event: BroadcastTransportEvent) => void) => BroadcastTransportSubscription;
};
