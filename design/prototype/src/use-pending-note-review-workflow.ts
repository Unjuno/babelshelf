import { useEffect, useRef, useState } from 'react';
import { makePendingNoteReview, validatePendingNoteReview, type PendingNoteDraft, type PendingNoteReview } from './pending-note-review.ts';

type Ports = {
  read: () => Promise<unknown>;
  update: (expected: unknown, next: PendingNoteReview) => Promise<PendingNoteReview>;
};

export function usePendingNoteReviewWorkflow({ read, update }: Ports) {
  const [review, setReview] = useState<PendingNoteReview | null>(null);
  const [raw, setRaw] = useState<unknown>(undefined);
  const [error, setError] = useState('');
  const reviewRef = useRef<PendingNoteReview | null>(null);
  const draftRef = useRef<PendingNoteDraft | null>(null);
  const writeQueue = useRef(Promise.resolve());
  const writeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const readEpoch = useRef(0);

  useEffect(() => () => {
    if (writeTimer.current) {
      clearTimeout(writeTimer.current);
      writeTimer.current = null;
    }
  }, []);

  function adoptSaved(value: unknown) {
    readEpoch.current += 1;
    setRaw(value);
    if (value === undefined) {
      reviewRef.current = null;
      draftRef.current = null;
      setReview(null);
      setError('');
      return;
    }
    try {
      const saved = validatePendingNoteReview(value);
      reviewRef.current = saved;
      draftRef.current = structuredClone(saved.note);
      setReview(saved);
      setError('');
    } catch {
      reviewRef.current = null;
      draftRef.current = null;
      setReview(null);
      setError('Saved note review unavailable');
    }
  }

  async function refresh() {
    const epoch = ++readEpoch.current;
    try {
      const value = await read();
      if (readEpoch.current !== epoch) return reviewRef.current ?? value;
      adoptSaved(value);
      return value;
    } catch (cause) {
      if (readEpoch.current === epoch) setError('Could not read saved note');
      throw cause;
    }
  }

  async function waitForWrites() {
    await writeQueue.current;
  }

  async function flush() {
    readEpoch.current += 1;
    if (writeTimer.current) {
      clearTimeout(writeTimer.current);
      writeTimer.current = null;
    }
    const write = writeQueue.current.then(async () => {
      const prior = reviewRef.current;
      const draft = draftRef.current;
      if (!prior || !draft) return;
      const next = makePendingNoteReview(draft, prior.turnId, prior.createdAt);
      if (JSON.stringify(next.note) === JSON.stringify(prior.note)) return;
      const saved = await update(prior, next);
      reviewRef.current = saved;
      setRaw(saved);
      setReview(saved);
      setError('');
    });
    writeQueue.current = write.catch(() => {});
    return write;
  }

  function updateDraft(patch: Partial<PendingNoteDraft>) {
    const current = draftRef.current;
    if (!current) return;
    readEpoch.current += 1;
    const next = { ...current, ...structuredClone(patch) };
    for (const key of ['dialogueCopy', 'dialogueCopyCoverage'] as const) {
      if (Object.hasOwn(patch, key) && patch[key] === undefined) delete (next as any)[key];
    }
    draftRef.current = next;
    if (writeTimer.current) clearTimeout(writeTimer.current);
    writeTimer.current = setTimeout(() => {
      writeTimer.current = null;
      void flush().catch(cause => setError((cause as Error).message || 'Could not save note draft'));
    }, 300);
  }

  async function replace(expected: unknown, next: PendingNoteReview) {
    readEpoch.current += 1;
    const saved = await update(expected, next);
    reviewRef.current = saved;
    draftRef.current = structuredClone(saved.note);
    setRaw(saved);
    setReview(saved);
    setError('');
    return saved;
  }

  return {
    review,
    raw,
    error,
    adoptSaved,
    refresh,
    updateDraft,
    flush,
    waitForWrites,
    replace,
    currentReview: () => reviewRef.current,
    currentDraft: () => draftRef.current,
    reportError: setError,
  };
}
