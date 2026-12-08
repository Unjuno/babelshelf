import { useEffect, useRef } from 'react';
import { applyLocalFont, localFontStore } from './local-fonts';
import type { AppearancePreferences } from './appearance-preference-contract.ts';
import type { LocalFont } from './local-font-contract.ts';

type Ports = {
  preferences: AppearancePreferences;
  update: (change: (current: AppearancePreferences) => AppearancePreferences) => void;
  flush: () => Promise<void>;
  notify: (message: string) => void;
};

export function useLocalFontWorkflow({ preferences, update, flush, notify }: Ports) {
  const busy = useRef(false);
  const registryKey = preferences.fonts.map(font => font.id + ':' + font.sha256).join('|');

  useEffect(() => {
    let current = true;
    const selected = preferences.fonts.find(font => font.id === preferences.fontFamily);
    if (!selected) {
      applyLocalFont(undefined);
      return () => { current = false; };
    }
    void localFontStore.read(selected).then(bytes => {
      if (current) applyLocalFont(selected, bytes);
    }).catch(() => {
      if (current) applyLocalFont(undefined);
    });
    return () => { current = false; };
  }, [preferences.fontFamily, registryKey]);

  async function importFont(file?: File) {
    if (!file || busy.current) return;
    busy.current = true;
    try {
      const font = await localFontStore.import(file);
      update(current => ({
        ...current,
        fonts: [...current.fonts.filter(item => item.id !== font.id), font],
        fontFamily: font.id,
      }));
      await flush();
      notify('Font imported · saved on this device');
    } catch (error) {
      notify((error as Error).message);
    } finally {
      busy.current = false;
    }
  }

  async function removeFont(font: LocalFont) {
    if (busy.current) return;
    busy.current = true;
    try {
      update(current => ({
        ...current,
        fonts: current.fonts.filter(item => item.id !== font.id),
        fontFamily: current.fontFamily === font.id ? 'system' : current.fontFamily,
      }));
      await flush();
      await localFontStore.remove(font);
      notify('Font removed');
    } catch (error) {
      notify((error as Error).message);
    } finally {
      busy.current = false;
    }
  }

  return { importFont, removeFont };
}
