import React, { useCallback, useMemo } from 'react';

import type { DayNotesRepository } from './dayNotes.repository';
import { createRequiredContext } from '@shared/state/createRequiredContext';
import { useDayKey } from '@shared/hooks/useDayKey';
import { useToast } from '@shared/state/ToastContext';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { useSyncedList } from '@shared/hooks/useSyncedList';
import { addDays } from '@shared/utils/date';
import { useSettings } from '../settings/SettingsContext';
import {
  cleanDayNote,
  notedDays,
  noteFor,
  type DayNote,
} from './models/dayNote';
import { t } from '@shared/i18n/i18n';

/** How far back the context keeps notes: enough for the longest Trends range. */
const HISTORY_DAYS = 180;

type DayNotesContextValue = {
  ready: boolean;
  /** False after a failed read: the notes held may be missing what's stored. */
  loaded: boolean;
  reload: () => Promise<unknown>;
  /** Notes are switched on in Settings (they are by default). Off hides them; nothing is deleted. */
  enabled: boolean;
  /** The last 180 days of notes, oldest first. */
  notes: DayNote[];
  /** The days with a note, for marking charts; empty while notes are switched off. */
  noted: ReadonlySet<string>;
  onDay: DayNote | undefined;
  /** Blank text removes it. False on a day that can't be edited, or before notes are read. */
  save: (text: string) => boolean;
  clearDay: () => void;
};

const [DayNotesContext, useDayNotes] =
  createRequiredContext<DayNotesContextValue>(
    'useDayNotes',
    'DayNotesProvider',
  );
export { useDayNotes };

/** A free-text note per day: how the body felt, what shaped the day. Must sit inside SettingsProvider. */
export function DayNotesProvider({
  repo,
  children,
}: {
  repo: DayNotesRepository;
  children: React.ReactNode;
}) {
  const { settings } = useSettings();
  const today = useDayKey();
  const { day, editable } = useViewedDay();
  const enabled = settings.trackNotes;
  const toast = useToast();

  const { entries, ready, loaded, reload, change } = useSyncedList(
    useCallback(
      () => repo.load(addDays(today, -(HISTORY_DAYS - 1)), today),
      [repo, today],
    ),
    'Could not load notes',
  );

  const onDay = noteFor(entries, day);
  // Built once per change rather than by each chart that marks noted days.
  const noted = useMemo(
    () => (enabled ? notedDays(entries) : new Set<string>()),
    [enabled, entries],
  );

  const clearDay = useCallback(() => {
    if (!editable) return;
    change((prev) => prev.filter((n) => n.day !== day), repo.remove(day), {
      log: 'Could not remove note',
      toast: t('domain.dayNotesContext.couldntRemoveYourNote'),
    });
  }, [repo, day, editable, change]);

  const save = useCallback(
    (raw: string) => {
      if (!editable) return false;
      // A note that couldn't be read looks blank, and saving would replace it.
      if (!loaded) {
        toast.show(t('domain.dayNotesContext.couldntSaveYourNote'));
        return false;
      }
      const text = cleanDayNote(raw);
      if (!text) {
        clearDay();
        return true;
      }
      const note: DayNote = { day, text };
      change(
        (prev) => [...prev.filter((n) => n.day !== day), note],
        repo.save(note),
        {
          log: 'Could not save note',
          toast: t('domain.dayNotesContext.couldntSaveYourNote'),
        },
      );
      return true;
    },
    [repo, day, editable, loaded, toast, change, clearDay],
  );

  const value = useMemo<DayNotesContextValue>(
    () => ({
      ready,
      loaded,
      reload,
      enabled,
      notes: entries,
      noted,
      onDay,
      save,
      clearDay,
    }),
    [ready, loaded, reload, enabled, entries, noted, onDay, save, clearDay],
  );

  return (
    <DayNotesContext.Provider value={value}>
      {children}
    </DayNotesContext.Provider>
  );
}
