import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type PropsWithChildren,
} from 'react';
import { Platform } from 'react-native';

import {
  advanceBroadcastToast,
  dismissBroadcastSong,
  initialBroadcastState,
  pruneExpiredBroadcasts,
  receiveBroadcast,
  type BroadcastState,
} from './broadcastState';
import type { IncomingSongBroadcast, SongBroadcast } from './broadcastTypes';
import { proximityTransport } from './proximityTransport';

type BroadcastAction =
  | { type: 'receive'; broadcast: IncomingSongBroadcast; now?: number }
  | { type: 'dismissSong'; slug: string; now?: number }
  | { type: 'advanceToast'; now?: number }
  | { type: 'prune'; now?: number };

type BroadcastContextValue = BroadcastState & {
  canBroadcast: boolean;
  transportError: string | null;
  broadcastSong: (broadcast: { slug: string; title: string }) => Promise<boolean>;
  receiveSongBroadcast: (broadcast: IncomingSongBroadcast) => void;
  dismissSongBroadcast: (slug: string) => void;
  advanceToast: () => void;
};

const BroadcastContext = createContext<BroadcastContextValue | null>(null);

const broadcastReducer = (state: BroadcastState, action: BroadcastAction): BroadcastState => {
  switch (action.type) {
    case 'receive':
      return receiveBroadcast(state, action.broadcast, action.now);
    case 'dismissSong':
      return dismissBroadcastSong(state, action.slug, action.now);
    case 'advanceToast':
      return advanceBroadcastToast(state, action.now);
    case 'prune':
      return pruneExpiredBroadcasts(state, action.now ?? Date.now());
    default:
      return state;
  }
};

export const BroadcastProvider = ({ children }: PropsWithChildren) => {
  const [state, dispatch] = useReducer(broadcastReducer, initialBroadcastState);
  const [canBroadcast, setCanBroadcast] = useState(false);
  const [transportError, setTransportError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const startTransport = async () => {
      if (Platform.OS === 'web') {
        setCanBroadcast(false);
        return;
      }

      const status = await proximityTransport.getStatus();
      if (isMounted) setCanBroadcast(status === 'available');

      await proximityTransport.startListening();
    };

    const subscription = proximityTransport.subscribe((event) => {
      if (event.type === 'broadcast') {
        dispatch({ type: 'receive', broadcast: event.broadcast });
      } else if (event.type === 'status') {
        setCanBroadcast(event.status === 'available');
      } else if (event.type === 'error') {
        setTransportError(event.error.message);
      }
    });

    startTransport().catch((error: unknown) => {
      setCanBroadcast(false);
      setTransportError(error instanceof Error ? error.message : 'Nearby broadcast is unavailable.');
    });

    return () => {
      isMounted = false;
      subscription.remove();
      proximityTransport.stopListening();
    };
  }, []);

  useEffect(() => {
    const interval = setInterval(() => dispatch({ type: 'prune' }), 30 * 1000);
    return () => clearInterval(interval);
  }, []);

  const broadcastSong = useCallback(async (broadcast: { slug: string; title: string }) => {
    try {
      await proximityTransport.broadcastSong(broadcast);
      setTransportError(null);
      return true;
    } catch (error) {
      setTransportError(error instanceof Error ? error.message : 'Broadcast failed.');
      return false;
    }
  }, []);

  const receiveSongBroadcast = useCallback((broadcast: IncomingSongBroadcast) => {
    dispatch({ type: 'receive', broadcast });
  }, []);

  const dismissSongBroadcast = useCallback((slug: string) => {
    dispatch({ type: 'dismissSong', slug });
  }, []);

  const advanceToast = useCallback(() => {
    dispatch({ type: 'advanceToast' });
  }, []);

  const contextValue = useMemo<BroadcastContextValue>(
    () => ({
      ...state,
      canBroadcast,
      transportError,
      broadcastSong,
      receiveSongBroadcast,
      dismissSongBroadcast,
      advanceToast,
    }),
    [
      state,
      canBroadcast,
      transportError,
      broadcastSong,
      receiveSongBroadcast,
      dismissSongBroadcast,
      advanceToast,
    ],
  );

  return <BroadcastContext.Provider value={contextValue}>{children}</BroadcastContext.Provider>;
};

export const useBroadcasts = () => {
  const contextValue = useContext(BroadcastContext);
  if (!contextValue) {
    throw new Error('useBroadcasts must be used inside BroadcastProvider.');
  }

  return contextValue;
};

export type { SongBroadcast };
