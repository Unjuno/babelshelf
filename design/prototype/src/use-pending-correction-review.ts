import { useEffect, useRef, useState } from 'react';
import { validatePendingCorrection, type PendingCorrection } from './pending-correction.ts';

type Ports = {
  ready: boolean;
  suspended: boolean;
  busy: () => boolean;
  read: () => Promise<unknown>;
};

/** Owns the validated UI projection of the durable pending-correction record. */
export function usePendingCorrectionReview({ ready, suspended, busy, read }: Ports) {
  const [review, setReview] = useState<PendingCorrection | null>(null);
  const [raw, setRaw] = useState<unknown>(undefined);
  const [error, setError] = useState('');
  const busyRef = useRef(busy);
  const readRef = useRef(read);
  busyRef.current = busy;
  readRef.current = read;

  function adoptSaved(value: unknown) {
    setRaw(value);
    if (value === undefined) {
      setReview(null);
      setError('');
      return;
    }
    try {
      setReview(validatePendingCorrection(value));
      setError('');
    } catch {
      setReview(null);
      setError('Saved review unavailable');
    }
  }

  async function refresh() {
    try {
      const value = await read();
      adoptSaved(value);
      return value;
    } catch (cause) {
      setError('Could not read saved review');
      throw cause;
    }
  }

  useEffect(() => {
    if (!ready || suspended) return;
    let alive = true;
    const readSavedReview = () => {
      if (busyRef.current()) return;
      void readRef.current().then(value => {
        if (alive) adoptSaved(value);
      }).catch(() => {
        if (alive) setError('Could not read saved review');
      });
    };
    readSavedReview();
    window.addEventListener('focus', readSavedReview);
    return () => {
      alive = false;
      window.removeEventListener('focus', readSavedReview);
    };
  }, [ready, suspended]);

  return { review, raw, error, adoptSaved, refresh };
}
