import { useRef, useState } from 'react';
import type { ActivityRecord } from './activity-contract.ts';
import { recordProcessingOperation, type ProcessingTool } from './processing-history.ts';

type Ports = {
  read: () => Promise<ActivityRecord[]>;
  persist: (activity: ActivityRecord) => Promise<void>;
  onFailure?: (activity: ActivityRecord & { status: 'failed' | 'stopped' }) => void;
};

/** Owns the in-flight index and saved-history projection for local processing receipts. */
export function useProcessingActivity({ read, persist, onFailure }: Ports) {
  const [records, setRecords] = useState<ActivityRecord[]>([]);
  const activeIds = useRef(new Set<string>());

  async function load() {
    const next = await read();
    setRecords(next);
    return next;
  }

  async function trace<T>(
    tool: ProcessingTool,
    input: unknown,
    work: () => Promise<T>,
    project: (result: T) => unknown,
    stopped: () => boolean,
  ) {
    let id: string | undefined;
    try {
      return await recordProcessingOperation(tool, input, work, async activity => {
        await persist(activity);
        id = activity.id;
        if (activity.status === 'running') activeIds.current.add(activity.id);
        else activeIds.current.delete(activity.id);
        if (activity.status === 'failed' || activity.status === 'stopped') {
          try { onFailure?.(activity as ActivityRecord & { status: 'failed' | 'stopped' }); } catch { /* Diagnostics never change the operation result. */ }
        }
      }, project, stopped);
    } finally {
      if (id) activeIds.current.delete(id);
    }
  }

  return { records, activeIds: activeIds.current, load, trace };
}
