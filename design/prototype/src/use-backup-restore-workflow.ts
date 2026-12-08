import { useCallback, useRef, useState } from 'react';
import type { BackupRestoreReview, RestoreMode } from './backup-contract.ts';

type RestoreResult = {
  conflicts: unknown[];
  added: { notes: number; settings: number; runs: number };
  restored: boolean;
};

type RestoreAction = 'review-note' | 'review-settings' | 'back' | 'cancel' | 'restore-note' | 'restore-settings' | 'restore' | 'restore-new';

type Ports = {
  backup: () => Promise<unknown>;
  reviewBackup: (text: string) => Promise<BackupRestoreReview>;
  restore: (text: string, expected: string, mode: RestoreMode) => Promise<RestoreResult>;
  restoreNote: (text: string, expected: string, noteId: string) => Promise<void>;
  restoreSettings: (text: string, expected: string) => Promise<number>;
  settleWrites: () => Promise<void>;
  refreshStorage: () => Promise<void>;
  afterRestore: () => Promise<void>;
  hideKeyboard: () => void;
  setSheet: (sheet: 'restore-backup' | null) => void;
  clearSheetError: () => void;
  reportSheetError: (message: string) => void;
  toast: (message: string) => void;
  dateStamp: () => string;
};

/** Owns backup export/import sequencing, conflict review and restore-operation exclusion. */
export function useBackupRestoreWorkflow(ports: Ports) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const operationLock = useRef(false);
  const [busy, setBusy] = useState(false);
  const [pickerStatus, setPickerStatus] = useState('');
  const [text, setText] = useState('');
  const [review, setReview] = useState<BackupRestoreReview | null>(null);
  const [reviewingSettings, setReviewingSettings] = useState(false);
  const [reviewingNote, setReviewingNote] = useState<string | null>(null);

  function clearReview() {
    setText('');
    setReview(null);
    setReviewingSettings(false);
    setReviewingNote(null);
  }

  async function exportBackup() {
    if (operationLock.current) return;
    operationLock.current = true;
    setBusy(true);
    try {
      await ports.settleWrites();
      const [{ stateBackupBlob }, pack] = await Promise.all([import('./backup-state.ts'), ports.backup()]);
      const url = URL.createObjectURL(stateBackupBlob(pack));
      const link = document.createElement('a');
      link.href = url;
      link.download = `babelshelf-${ports.dateStamp()}.brainpack`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch (error) {
      ports.toast((error as Error).message);
    } finally {
      operationLock.current = false;
      setBusy(false);
    }
  }

  function chooseFile() {
    if (busy || operationLock.current) return;
    operationLock.current = true;
    setBusy(true);
    setPickerStatus('Choose a backup file. Nothing changes until you confirm a restore.');
    try {
      inputRef.current?.click();
    } finally {
      operationLock.current = false;
      setBusy(false);
    }
  }

  async function previewFile(file: File, canPreview: boolean) {
    if (operationLock.current) return;
    if (!canPreview) {
      setPickerStatus('Stop generation first · no data changed');
      return;
    }
    setPickerStatus('Checking backup… nothing changes until you confirm a restore.');
    operationLock.current = true;
    setBusy(true);
    try {
      if (file.size > 200000000) throw Error('Backup too large · 200 MB limit');
      await ports.settleWrites();
      const nextText = await file.text();
      const nextReview = await ports.reviewBackup(nextText);
      setText(nextText);
      setReview(nextReview);
      setReviewingSettings(false);
      setReviewingNote(null);
      ports.hideKeyboard();
      ports.setSheet('restore-backup');
      setPickerStatus('');
    } catch (error) {
      const reason = (error as Error).message || 'Backup could not be checked';
      setPickerStatus(reason.includes('nothing changed') ? reason : `${reason} · nothing changed`);
    } finally {
      operationLock.current = false;
      setBusy(false);
    }
  }

  const cancelFileSelection = useCallback(() => {
    if (operationLock.current) return;
    setPickerStatus('No backup selected · nothing changed');
    setBusy(false);
  }, []);

  async function restore(mode: RestoreMode = 'strict') {
    if (operationLock.current || !review || (mode === 'strict' ? review.conflicts.length > 0 : !review.newOnly)) return;
    operationLock.current = true;
    ports.clearSheetError();
    setBusy(true);
    let committed = false;
    try {
      await ports.settleWrites();
      const result = await ports.restore(text, review.expected, mode);
      if (!result.restored) {
        setReview(await ports.reviewBackup(text));
        return;
      }
      committed = true;
      await ports.afterRestore();
      const added = result.added.notes + result.added.settings + result.added.runs;
      ports.setSheet(null);
      clearReview();
      ports.toast((added ? `Restored · ${added} records` : 'No new records') + (mode === 'new-only' ? ' · Existing kept' : ''));
    } catch (error) {
      ports.reportSheetError(committed ? 'Restored · reopen app to refresh' : (error as Error).message);
    } finally {
      operationLock.current = false;
      setBusy(false);
    }
  }

  async function restoreNote() {
    if (operationLock.current || !review || !reviewingNote) return;
    operationLock.current = true;
    ports.clearSheetError();
    setBusy(true);
    let committed = false;
    try {
      await ports.settleWrites();
      await ports.restoreNote(text, review.expected, reviewingNote);
      committed = true;
      await ports.refreshStorage();
      ports.setSheet(null);
      clearReview();
      ports.toast('Restored as new revision');
    } catch (error) {
      ports.reportSheetError(committed ? 'Restored · reopen app to refresh' : (error as Error).message);
    } finally {
      operationLock.current = false;
      setBusy(false);
    }
  }

  async function restoreSettings() {
    if (operationLock.current || !review || !reviewingSettings || !review.settingsRecovery.length) return;
    operationLock.current = true;
    ports.clearSheetError();
    setBusy(true);
    let committed = false;
    try {
      await ports.settleWrites();
      const count = await ports.restoreSettings(text, review.expected);
      committed = true;
      await ports.refreshStorage();
      ports.setSheet(null);
      clearReview();
      ports.toast(`Settings restored · ${count}`);
    } catch (error) {
      ports.reportSheetError(committed ? 'Restored · reopen app to refresh' : (error as Error).message);
    } finally {
      operationLock.current = false;
      setBusy(false);
    }
  }

  function handleAction(action: RestoreAction, noteId?: string) {
    if (operationLock.current) return;
    if (action === 'review-note') {
      if (noteId) setReviewingNote(noteId);
      return;
    }
    if (action === 'review-settings') {
      setReviewingSettings(true);
      return;
    }
    if (action === 'back') {
      setReviewingNote(null);
      setReviewingSettings(false);
      return;
    }
    if (action === 'cancel') {
      ports.setSheet(null);
      clearReview();
      return;
    }
    if (action === 'restore-note') {
      void restoreNote();
      return;
    }
    if (action === 'restore-settings') {
      void restoreSettings();
      return;
    }
    void restore(action === 'restore-new' ? 'new-only' : 'strict');
  }

  return {
    inputRef,
    cancelFileSelection,
    busy,
    pickerStatus,
    review,
    reviewingNote,
    reviewingSettings,
    exportBackup,
    chooseFile,
    previewFile,
    handleAction,
  };
}
