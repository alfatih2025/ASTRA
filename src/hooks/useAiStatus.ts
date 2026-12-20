import { useEffect, useState } from 'react';
import { fetchAiStatus } from '../services/aiService';
import type { AiStatusResponse } from '../types/ai';

let cachedStatus: AiStatusResponse | null = null;
let inFlightPromise: Promise<AiStatusResponse> | null = null;

function loadStatusOnce(): Promise<AiStatusResponse> {
  if (cachedStatus) return Promise.resolve(cachedStatus);
  if (!inFlightPromise) {
    inFlightPromise = fetchAiStatus()
      .then((res) => {
        cachedStatus = res;
        return res;
      })
      .finally(() => {
        inFlightPromise = null;
      });
  }
  return inFlightPromise;
}

export function useAiStatus() {
  const [status, setStatus] = useState<AiStatusResponse | null>(cachedStatus);
  const [isLoading, setIsLoading] = useState(!cachedStatus);

  useEffect(() => {
    let mounted = true;
    loadStatusOnce()
      .then((res) => {
        if (mounted) {
          setStatus(res);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (mounted) {
          setIsLoading(false);
        }
      });
    return () => {
      mounted = false;
    };
  }, []);

  const anyConfigured = Boolean(status?.geminiConfigured || status?.openrouterConfigured);

  return { status, isLoading, anyConfigured };
}
