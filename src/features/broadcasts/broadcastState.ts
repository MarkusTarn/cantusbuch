import { BROADCAST_TTL_MS, type IncomingSongBroadcast, type SongBroadcast } from './broadcastTypes';

export type BroadcastState = {
  activeBroadcasts: SongBroadcast[];
  suppressedUntilBySlug: Record<string, number>;
  toastQueue: SongBroadcast[];
  currentToast: SongBroadcast | null;
};

export const initialBroadcastState: BroadcastState = {
  activeBroadcasts: [],
  suppressedUntilBySlug: {},
  toastQueue: [],
  currentToast: null,
};

const getBroadcastId = (broadcast: IncomingSongBroadcast, receivedAt: number) =>
  broadcast.id ?? `${broadcast.slug}:${receivedAt}`;

export const pruneExpiredBroadcasts = (state: BroadcastState, now: number): BroadcastState => {
  const activeBroadcasts = state.activeBroadcasts.filter((broadcast) => broadcast.expiresAt > now);
  const toastQueue = state.toastQueue.filter((broadcast) => broadcast.expiresAt > now);
  const currentToast =
    state.currentToast && state.currentToast.expiresAt > now ? state.currentToast : null;
  const suppressedUntilBySlug = Object.fromEntries(
    Object.entries(state.suppressedUntilBySlug).filter(([, suppressedUntil]) => suppressedUntil > now),
  );

  return {
    activeBroadcasts,
    suppressedUntilBySlug,
    toastQueue,
    currentToast,
  };
};

export const receiveBroadcast = (
  state: BroadcastState,
  incomingBroadcast: IncomingSongBroadcast,
  now = Date.now(),
): BroadcastState => {
  const prunedState = pruneExpiredBroadcasts(state, now);
  const isSongActive = prunedState.activeBroadcasts.some(
    (broadcast) => broadcast.slug === incomingBroadcast.slug,
  );
  const isSongSuppressed = (prunedState.suppressedUntilBySlug[incomingBroadcast.slug] ?? 0) > now;

  if (isSongActive || isSongSuppressed) {
    return prunedState;
  }

  const receivedAt = incomingBroadcast.receivedAt ?? now;
  const broadcast: SongBroadcast = {
    id: getBroadcastId(incomingBroadcast, receivedAt),
    slug: incomingBroadcast.slug,
    title: incomingBroadcast.title,
    receivedAt,
    expiresAt: receivedAt + BROADCAST_TTL_MS,
  };

  return {
    ...prunedState,
    activeBroadcasts: [broadcast, ...prunedState.activeBroadcasts],
    currentToast: prunedState.currentToast ?? broadcast,
    toastQueue: prunedState.currentToast ? [...prunedState.toastQueue, broadcast] : prunedState.toastQueue,
  };
};

export const dismissBroadcastSong = (
  state: BroadcastState,
  slug: string,
  now = Date.now(),
): BroadcastState => {
  const prunedState = pruneExpiredBroadcasts(state, now);
  const matchingBroadcasts = prunedState.activeBroadcasts.filter((broadcast) => broadcast.slug === slug);
  const suppressedUntil = Math.max(
    prunedState.suppressedUntilBySlug[slug] ?? 0,
    ...matchingBroadcasts.map((broadcast) => broadcast.expiresAt),
  );

  return {
    activeBroadcasts: prunedState.activeBroadcasts.filter((broadcast) => broadcast.slug !== slug),
    suppressedUntilBySlug:
      suppressedUntil > now
        ? { ...prunedState.suppressedUntilBySlug, [slug]: suppressedUntil }
        : prunedState.suppressedUntilBySlug,
    toastQueue: prunedState.toastQueue.filter((broadcast) => broadcast.slug !== slug),
    currentToast: prunedState.currentToast?.slug === slug ? null : prunedState.currentToast,
  };
};

export const advanceBroadcastToast = (state: BroadcastState, now = Date.now()): BroadcastState => {
  const prunedState = pruneExpiredBroadcasts(state, now);
  const [nextToast, ...toastQueue] = prunedState.toastQueue;

  return {
    ...prunedState,
    currentToast: nextToast ?? null,
    toastQueue,
  };
};
