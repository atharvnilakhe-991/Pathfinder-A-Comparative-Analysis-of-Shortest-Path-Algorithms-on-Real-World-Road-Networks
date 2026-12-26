import { useState, useEffect } from 'react';
import type { NetworkInfo } from '../types/pathfinder';
import { api } from '../services/api';

export function useNetworkInfo() {
  const [networkInfo, setNetworkInfo] = useState<NetworkInfo | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    api.getNetworkInfo()
      .then((data) => {
        if (mounted) {
          setNetworkInfo(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (mounted) {
          setError(err.message);
          // Set sensible fallback info so page displays nicely even if backend is offline
          setNetworkInfo({
            name: 'OpenStreetMap Road Network',
            region: 'Demo Region',
            nodes: 28450,
            edges: 74120,
            source: 'OpenStreetMap',
            isMock: true,
          });
          setLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  return { networkInfo, loading, error };
}
