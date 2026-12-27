import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';

import {
  cancelSessionReminder,
  getSessionReminder,
  scheduleSessionReminder,
} from '../../services/remindersApi';

import type { TutorSession } from '../../types/tutoring';

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(),
    setItem: jest.fn(),
  },
}));

jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  scheduleNotificationAsync: jest.fn(),
  cancelScheduledNotificationAsync: jest.fn(),
  getAllScheduledNotificationsAsync: jest.fn(),
  SchedulableTriggerInputTypes: {
    DATE: 'date',
  },
}));

const STORAGE_KEY = '@tutorhub/session-reminders';

const session = {
  id: 1,
  subject: 'Data Structures',
  tutor: 'Test Tutor',
  category: 'Programming',
  description: 'Test session',
  day: 'Mon',
  start_time: '23:59',
  end_time: '23:59',
  room: 'Room 101',
  lat: 0,
  lng: 0,
  seats: 5,
  color: '#000000',
} as TutorSession;

describe('remindersApi', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    jest.mocked(AsyncStorage.getItem).mockResolvedValue(null);
    jest.mocked(AsyncStorage.setItem).mockResolvedValue(undefined);

    jest.mocked(Notifications.requestPermissionsAsync).mockResolvedValue({
      granted: true,
    } as Notifications.NotificationPermissionsStatus);

    jest.mocked(Notifications.scheduleNotificationAsync).mockResolvedValue(
      'new-notification-id',
    );

    jest.mocked(Notifications.cancelScheduledNotificationAsync).mockResolvedValue(
      undefined,
    );

    jest.mocked(
      Notifications.getAllScheduledNotificationsAsync,
    ).mockResolvedValue([]);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('does not schedule a reminder when notification permission is denied', async () => {
    jest.mocked(Notifications.requestPermissionsAsync).mockResolvedValue({
      granted: false,
    } as Notifications.NotificationPermissionsStatus);

    await expect(
      scheduleSessionReminder(1, session),
    ).rejects.toThrow('Notification permission is required');

    expect(Notifications.scheduleNotificationAsync).not.toHaveBeenCalled();
    expect(AsyncStorage.setItem).not.toHaveBeenCalled();
  });

  it('rejects reminders when a session starts in less than 30 minutes', async () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(2026, 5, 1, 23, 40));

    await expect(
      scheduleSessionReminder(1, session),
    ).rejects.toThrow('This session starts in less than 30 minutes');

    expect(Notifications.scheduleNotificationAsync).not.toHaveBeenCalled();
    expect(AsyncStorage.setItem).not.toHaveBeenCalled();
  });

  it('schedules a notification when permission is granted', async () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(2026, 5, 1, 8, 0));

    const bookingId = await scheduleSessionReminder(1, session);

    expect(bookingId).toBe('new-notification-id');
    expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledTimes(1);

    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      STORAGE_KEY,
      JSON.stringify([
        {
          bookingId: 1,
          notificationId: 'new-notification-id',
        },
      ]),
    );
  });

  it('cancels an older notification when scheduling a replacement', async () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(2026, 5, 1, 8, 0));

    jest.mocked(AsyncStorage.getItem).mockResolvedValue(
      JSON.stringify([
        {
          bookingId: 1,
          notificationId: 'old-notification-id',
        },
      ]),
    );

    await scheduleSessionReminder(1, session);

    expect(
      Notifications.cancelScheduledNotificationAsync,
    ).toHaveBeenCalledWith('old-notification-id');

    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      STORAGE_KEY,
      JSON.stringify([
        {
          bookingId: 1,
          notificationId: 'new-notification-id',
        },
      ]),
    );
  });

  it('cancels a reminder and removes it from storage', async () => {
    jest.mocked(AsyncStorage.getItem).mockResolvedValue(
      JSON.stringify([
        {
          bookingId: 1,
          notificationId: 'notification-to-cancel',
        },
      ]),
    );

    await cancelSessionReminder(1);

    expect(
      Notifications.cancelScheduledNotificationAsync,
    ).toHaveBeenCalledWith('notification-to-cancel');

    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      STORAGE_KEY,
      JSON.stringify([]),
    );
  });

  it('removes expired reminders that are no longer scheduled', async () => {
    jest.mocked(AsyncStorage.getItem).mockResolvedValue(
      JSON.stringify([
        {
          bookingId: 1,
          notificationId: 'expired-notification',
        },
      ]),
    );

    jest.mocked(
      Notifications.getAllScheduledNotificationsAsync,
    ).mockResolvedValue([]);

    const reminder = await getSessionReminder(1);

    expect(reminder).toBeUndefined();

    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      STORAGE_KEY,
      JSON.stringify([]),
    );
  });
});
