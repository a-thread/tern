import React, {
  createContext,
  useCallback,
  useState,
} from 'react';
import { StyleSheet, View } from 'react-native';

import LoadingScene from './components/LoadingScene/LoadingScene';

type Request = { background?: string };
type Show = (request: Request) => () => void;

export const LoadingContext = createContext<Show | null>(null);

/**
 * Draws the one loading scene for whoever asks, so it flies on unbroken while startup passes
 * from one gate to the next.
 */
export function LoadingHost({ children }: { children: React.ReactNode }) {
  const [requests, setRequests] = useState<Request[]>([]);
  const show = useCallback((request: Request) => {
    setRequests((all) => [...all, request]);
    return () => setRequests((all) => all.filter((r) => r !== request));
  }, []);
  const latest = requests[requests.length - 1];
  return (
    <LoadingContext.Provider value={show}>
      <View style={styles.fill}>
        {children}
        {latest ? (
          <View style={StyleSheet.absoluteFill}>
            <LoadingScene background={latest.background} />
          </View>
        ) : null}
      </View>
    </LoadingContext.Provider>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
