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
  const readEpoch = useRef(0);
  busyRef.current = busy;
  readRef.current = read;

  function applySaved(value: unknown) {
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

  function adoptSaved(value: unknown) {
    readEpoch.current++;
    applySaved(value);
  }

  async function refresh() {
    const ticket = ++readEpoch.current;
    try {
      const value = await read();
      if (ticket === readEpoch.current) applySaved(value);
      return value;
    } catch (cause) {
      if (ticket === readEpoch.current) setError('Could not read saved review');
      throw cause;
    }
  }

  useEffect(() => {
    if (!ready || suspended) return;
    let alive = true;
    const readSavedReview = () => {
      if (busyRef.current()) return;
      const ticket = ++readEpoch.current;
      void readRef.current().then(value => {
        if (alive && ticket === readEpoch.current && !busyRef.current()) applySaved(value);
      }).catch(() => {
        if (alive && ticket === readEpoch.current && !busyRef.current()) setError('Could not read saved review');
      });
    };
    readSavedReview();
    window.addEventListener('focus', readSavedReview);
    return () => {
      alive = false;
      readEpoch.current++;
      window.removeEventListener('focus', readSavedReview);
    };
  }, [ready, suspended]);

  return { review, raw, error, adoptSaved, refresh };
}
