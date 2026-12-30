'use client';

import { useCallback, useEffect, useState } from 'react';

export interface PrimerFontOption {
  key: string;
  label: string;
}

// Five reading typefaces chosen for distinct vibes, so readers of any age can
// pick a feel: Modern (app sans) -> Classic (serif) -> Friendly (rounded) ->
// Easy (accessible) -> Code (mono), then back to Modern.
export const PRIMER_FONTS: PrimerFontOption[] = [
  { key: 'sans', label: 'Modern' },
  { key: 'serif', label: 'Classic' },
  { key: 'rounded', label: 'Friendly' },
  { key: 'lexend', label: 'Easy' },
  { key: 'mono', label: 'Code' },
];

const STORAGE_KEY = 'primer-font';

export function usePrimerFont() {
  const [index, setIndex] = useState<number | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      const found = PRIMER_FONTS.findIndex((font) => font.key === stored);
      if (found >= 0) setIndex(found);
    } catch {
      // Ignore storage errors (private mode, disabled storage, etc.).
    }
  }, []);

  useEffect(() => {
    if (index === null) return;

    const root = document.documentElement;
    const key = PRIMER_FONTS[index].key;
    root.setAttribute('data-primer-font', key);
    try {
      localStorage.setItem(STORAGE_KEY, key);
    } catch {
      // Ignore.
    }
    return () => root.removeAttribute('data-primer-font');
  }, [index]);

  const cycleFont = useCallback(() => {
    const lessonDefault = document.querySelector('[data-primer-default-font]')?.getAttribute('data-primer-default-font');
    const defaultIndex = PRIMER_FONTS.findIndex((font) => font.key === lessonDefault);
    setIndex((current) => ((current ?? Math.max(0, defaultIndex)) + 1) % PRIMER_FONTS.length);
  }, []);

  return { font: index === null ? null : PRIMER_FONTS[index], cycleFont };
}
