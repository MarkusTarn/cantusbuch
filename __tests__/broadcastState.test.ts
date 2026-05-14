import {
  advanceBroadcastToast,
  dismissBroadcastSong,
  initialBroadcastState,
  pruneExpiredBroadcasts,
  receiveBroadcast,
} from '../src/features/broadcasts/broadcastState';
import { BROADCAST_TTL_MS } from '../src/features/broadcasts/broadcastTypes';

describe('broadcastState', () => {
  it('adds a received broadcast to active broadcasts and current toast', () => {
    const state = receiveBroadcast(
      initialBroadcastState,
      { slug: 'gaudeamus-igitur', title: 'Gaudeamus igitur' },
      1000,
    );

    expect(state.activeBroadcasts).toHaveLength(1);
    expect(state.currentToast?.slug).toBe('gaudeamus-igitur');
    expect(state.activeBroadcasts[0].expiresAt).toBe(1000 + BROADCAST_TTL_MS);
  });

  it('suppresses duplicate broadcasts for the same song during the active window', () => {
    const firstState = receiveBroadcast(
      initialBroadcastState,
      { slug: 'gaudeamus-igitur', title: 'Gaudeamus igitur' },
      1000,
    );
    const secondState = receiveBroadcast(
      firstState,
      { slug: 'gaudeamus-igitur', title: 'Gaudeamus igitur' },
      2000,
    );

    expect(secondState.activeBroadcasts).toHaveLength(1);
    expect(secondState.toastQueue).toHaveLength(0);
  });

  it('queues toast notifications for different songs', () => {
    const firstState = receiveBroadcast(
      initialBroadcastState,
      { slug: 'gaudeamus-igitur', title: 'Gaudeamus igitur' },
      1000,
    );
    const secondState = receiveBroadcast(firstState, { slug: 'eesti-humn', title: 'Eesti hümn' }, 2000);

    expect(secondState.activeBroadcasts).toHaveLength(2);
    expect(secondState.currentToast?.slug).toBe('gaudeamus-igitur');
    expect(secondState.toastQueue.map((broadcast) => broadcast.slug)).toEqual(['eesti-humn']);
  });

  it('keeps opened broadcasts active when the toast advances', () => {
    const firstState = receiveBroadcast(
      initialBroadcastState,
      { slug: 'gaudeamus-igitur', title: 'Gaudeamus igitur' },
      1000,
    );
    const secondState = receiveBroadcast(firstState, { slug: 'eesti-humn', title: 'Eesti hümn' }, 2000);
    const advancedState = advanceBroadcastToast(secondState, 3000);

    expect(advancedState.activeBroadcasts.map((broadcast) => broadcast.slug)).toEqual([
      'eesti-humn',
      'gaudeamus-igitur',
    ]);
    expect(advancedState.currentToast?.slug).toBe('eesti-humn');
  });

  it('dismisses all active broadcasts for a song and suppresses it until expiry', () => {
    const firstState = receiveBroadcast(
      initialBroadcastState,
      { slug: 'gaudeamus-igitur', title: 'Gaudeamus igitur' },
      1000,
    );
    const dismissedState = dismissBroadcastSong(firstState, 'gaudeamus-igitur', 2000);
    const repeatedState = receiveBroadcast(
      dismissedState,
      { slug: 'gaudeamus-igitur', title: 'Gaudeamus igitur' },
      3000,
    );

    expect(dismissedState.activeBroadcasts).toHaveLength(0);
    expect(repeatedState.activeBroadcasts).toHaveLength(0);
    expect(repeatedState.suppressedUntilBySlug['gaudeamus-igitur']).toBe(1000 + BROADCAST_TTL_MS);
  });

  it('allows the same song again after the active window expires', () => {
    const firstState = receiveBroadcast(
      initialBroadcastState,
      { slug: 'gaudeamus-igitur', title: 'Gaudeamus igitur' },
      1000,
    );
    const dismissedState = dismissBroadcastSong(firstState, 'gaudeamus-igitur', 2000);
    const prunedState = pruneExpiredBroadcasts(dismissedState, 1000 + BROADCAST_TTL_MS + 1);
    const repeatedState = receiveBroadcast(
      prunedState,
      { slug: 'gaudeamus-igitur', title: 'Gaudeamus igitur' },
      1000 + BROADCAST_TTL_MS + 2,
    );

    expect(repeatedState.activeBroadcasts).toHaveLength(1);
  });
});
