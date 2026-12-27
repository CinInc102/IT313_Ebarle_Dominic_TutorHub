import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import type { TutorSession } from '../types/tutoring';

const REMINDER_STORAGE_KEY = '@tutorhub/session-reminders';
const REMINDER_MINUTES_BEFORE = 30;

export type SavedReminder = {
  bookingId: number;
  notificationId: string;
};

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

function getNextSessionDate(session: TutorSession): Date {
  const dayNumbers: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };

  const targetDay = dayNumbers[session.day];
  const [hours, minutes] = session.start_time.split(':').map(Number);

  const now = new Date();
  const sessionDate = new Date(now);

  sessionDate.setHours(hours, minutes, 0, 0);

  let daysUntil = (targetDay - now.getDay() + 7) % 7;

  if (daysUntil === 0 && sessionDate <= now) {
    daysUntil = 7;
  }

  sessionDate.setDate(sessionDate.getDate() + daysUntil);

  return sessionDate;
}

async function getSavedReminders(): Promise<SavedReminder[]> {
  const stored = await AsyncStorage.getItem(REMINDER_STORAGE_KEY);

  return stored ? JSON.parse(stored) as SavedReminder[] : [];
}

async function saveReminders(reminders: SavedReminder[]): Promise<void> {
  await AsyncStorage.setItem(
    REMINDER_STORAGE_KEY,
    JSON.stringify(reminders),
  );
}

export async function scheduleSessionReminder(
  bookingId: number,
  session: TutorSession,
): Promise<string> {
  const permission = await Notifications.requestPermissionsAsync();

  if (!permission.granted) {
    throw new Error(
      'Notification permission is required to set a session reminder.',
    );
  }

  const sessionDate = getNextSessionDate(session);

  const reminderDate = new Date(
    sessionDate.getTime() - REMINDER_MINUTES_BEFORE * 60 * 1000,
  );

  if (reminderDate <= new Date()) {
    throw new Error(
      'This session starts in less than 30 minutes. A reminder cannot be scheduled.',
    );
  }

  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: `Upcoming ${session.subject} Session`,
      body: `Your tutoring session with ${session.tutor} starts in 30 minutes at ${session.room}.`,
      sound: true,
      data: {
        bookingId,
        sessionId: session.id,
      },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: reminderDate,
    },
  });

  try {
    const reminders = await getSavedReminders();

    const previousReminders = reminders.filter(
      (item) => item.bookingId === bookingId,
    );

    await Promise.all(
      previousReminders.map((reminder) =>
        Notifications.cancelScheduledNotificationAsync(
          reminder.notificationId,
        ),
      ),
    );

    await saveReminders([
      ...reminders.filter((item) => item.bookingId !== bookingId),
      { bookingId, notificationId },
    ]);
  } catch (error) {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
    throw error;
  }

  return notificationId;
}

export async function cancelSessionReminder(
  bookingId: number,
): Promise<void> {
  const reminders = await getSavedReminders();

  const reminder = reminders.find(
    (item) => item.bookingId === bookingId,
  );

  if (reminder) {
    await Notifications.cancelScheduledNotificationAsync(
      reminder.notificationId,
    );
  }

  await saveReminders(
    reminders.filter((item) => item.bookingId !== bookingId),
  );
}

export async function getSessionReminder(
  bookingId: number,
): Promise<SavedReminder | undefined> {
  const reminders = await getSavedReminders();

  const pendingNotifications =
    await Notifications.getAllScheduledNotificationsAsync();

  const pendingIds = new Set(
    pendingNotifications.map((notification) => notification.identifier),
  );

  const activeReminders = reminders.filter((reminder) =>
    pendingIds.has(reminder.notificationId),
  );

  if (activeReminders.length !== reminders.length) {
    await saveReminders(activeReminders);
  }

  return activeReminders.find(
    (item) => item.bookingId === bookingId,
  );
}
