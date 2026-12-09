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
  const revisionRef = useRef(0);

  function clearPendingTimer() {
    if (writeTimer.current) {
      clearTimeout(writeTimer.current);
      writeTimer.current = null;
    }
  }

  useEffect(() => () => {
    clearPendingTimer();
    revisionRef.current += 1;
  }, []);

  function adoptSaved(value: unknown) {
    clearPendingTimer();
    revisionRef.current += 1;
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
    const expectedRevision = ++revisionRef.current;
    try {
      const value = await read();
      if (revisionRef.current === expectedRevision) adoptSaved(value);
      return value;
    } catch (cause) {
      if (revisionRef.current === expectedRevision) setError('Could not read saved note');
      throw cause;
    }
  }

  async function waitForWrites() {
    if (writeTimer.current) {
      await flush().catch(() => {});
    }
    await writeQueue.current;
  }

  async function flush() {
    clearPendingTimer();
    const expectedRevision = revisionRef.current;
    const write = writeQueue.current.then(async () => {
      if (revisionRef.current !== expectedRevision) return;
      const prior = reviewRef.current;
      const draft = draftRef.current;
      if (!prior || !draft) return;
      const next = makePendingNoteReview(draft, prior.turnId, prior.createdAt);
      if (JSON.stringify(next.note) === JSON.stringify(prior.note)) return;
      const saved = await update(prior, next);
      if (revisionRef.current !== expectedRevision) return;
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
    const next = { ...current, ...structuredClone(patch) };
    for (const key of ['dialogueCopy', 'dialogueCopyCoverage'] as const) {
      if (Object.hasOwn(patch, key) && patch[key] === undefined) delete (next as any)[key];
    }
    draftRef.current = next;
    clearPendingTimer();
    writeTimer.current = setTimeout(() => {
      writeTimer.current = null;
      void flush().catch(cause => setError((cause as Error).message || 'Could not save note draft'));
    }, 300);
  }

  async function replace(expected: unknown, next: PendingNoteReview) {
    clearPendingTimer();
    const expectedRevision = ++revisionRef.current;
    const write = writeQueue.current.then(async () => {
      if (revisionRef.current !== expectedRevision) return reviewRef.current ?? next;
      const saved = await update(expected, next);
      if (revisionRef.current === expectedRevision) {
        reviewRef.current = saved;
        draftRef.current = structuredClone(saved.note);
        setRaw(saved);
        setReview(saved);
        setError('');
      }
      return saved;
    });
    writeQueue.current = write.then(() => {}, () => {});
    return write;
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
