import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';

import {
  cancelSessionReminder,
  getSessionReminder,
  scheduleSessionReminder,
} from '../services/remindersApi';

import type { TutorSession } from '../types/tutoring';

export function useSessionReminders(bookingIds: number[]) {
  const [reminders, setReminders] = useState<Record<number, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [processingBookingId, setProcessingBookingId] = useState<number | null>(null);

  const refreshReminders = useCallback(async () => {
    try {
      const results = await Promise.all(
        bookingIds.map(async (bookingId) => {
          const reminder = await getSessionReminder(bookingId);
          return [bookingId, Boolean(reminder)] as const;
        }),
      );

      setReminders(Object.fromEntries(results));
    } finally {
      setLoading(false);
    }
  }, [bookingIds]);

  useEffect(() => {
    refreshReminders().catch((error) => {
      console.error('Unable to load session reminders:', error);
    });
  }, [refreshReminders]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        refreshReminders().catch((error) => {
          console.error('Unable to refresh session reminders:', error);
        });
      }
    });

    return () => subscription.remove();
  }, [refreshReminders]);

  const toggleReminder = async (
    bookingId: number,
    session: TutorSession,
  ) => {
    if (processingBookingId !== null) return;

    setProcessingBookingId(bookingId);

    try {
      if (reminders[bookingId]) {
        await cancelSessionReminder(bookingId);

        setReminders((current) => ({
          ...current,
          [bookingId]: false,
        }));

        return 'cancelled' as const;
      }

      await scheduleSessionReminder(bookingId, session);

      setReminders((current) => ({
        ...current,
        [bookingId]: true,
      }));

      return 'scheduled' as const;
    } finally {
      setProcessingBookingId(null);
    }
  };

  return {
    reminders,
    loading,
    processingBookingId,
    toggleReminder,
    refreshReminders,
  };
}
