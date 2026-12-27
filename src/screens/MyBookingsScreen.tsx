import React, { useMemo, useRef, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Pressable,
  Alert,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '../context/AuthContext';
import { useBookings } from '../hooks/useBookings';
import { useSessions } from '../hooks/useSessions';
import { useSessionReminders } from '../hooks/useSessionReminders';
import StatusView from '../components/StatusView';
import { checkInBooking } from '../services/bookingsApi';
import { distanceM } from '../utils/distanceM';
import type { TutorSession } from '../types/tutoring';

const CHECK_IN_RADIUS_METERS = 200;

export default function MyBookingsScreen() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const {
    data: bookings,
    isLoading: bookingsLoading,
    isError: bookingsError,
    error: bookingError,
    refetch: refetchBookings,
  } = useBookings();

  const {
    data: sessions,
    isLoading: sessionsLoading,
    isError: sessionsError,
    refetch: refetchSessions,
  } = useSessions();

  const bookingIds = useMemo(
    () => (bookings ?? []).map((booking) => booking.id),
    [bookings],
  );

  const {
    reminders,
    loading: remindersLoading,
    processingBookingId,
    toggleReminder,
  } = useSessionReminders(bookingIds);

  const [checkingBookingId, setCheckingBookingId] = useState<number | null>(null);
  const checkInInProgress = useRef(false);

  const checkInMutation = useMutation({
    mutationFn: checkInBooking,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['bookings', user?.id],
      });

      Alert.alert(
        'Check-in Successful',
        'Your attendance has been recorded.',
      );
    },
  });

  const handleCheckIn = async (
    bookingId: number,
    session: TutorSession,
  ) => {
    if (checkInInProgress.current) return;

    checkInInProgress.current = true;
    setCheckingBookingId(bookingId);

    try {
      const permission =
        await Location.requestForegroundPermissionsAsync();

      if (permission.status !== 'granted') {
        if (!permission.canAskAgain) {
          Alert.alert(
            'Location Permission Required',
            'Location access is disabled. Please enable location permission in your phone settings to check in.',
            [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Open Settings',
                onPress: () => Linking.openSettings(),
              },
            ],
          );
        } else {
          Alert.alert(
            'Location Permission Required',
            'Please allow location access to verify that you are near the tutoring room.',
          );
        }

        return;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const distance = distanceM(
        position.coords.latitude,
        position.coords.longitude,
        session.lat,
        session.lng,
      );

      if (distance > CHECK_IN_RADIUS_METERS) {
        Alert.alert(
          'Too Far from the Tutoring Room',
          `You are approximately ${Math.round(distance)} meters away. You must be within ${CHECK_IN_RADIUS_METERS} meters of ${session.room} to check in.`,
        );

        return;
      }

      await checkInMutation.mutateAsync(bookingId);
    } catch (error) {
      Alert.alert(
        'Check-in Failed',
        error instanceof Error
          ? error.message
          : 'Unable to complete check-in. Please try again.',
      );
    } finally {
      checkInInProgress.current = false;
      setCheckingBookingId(null);
    }
  };

  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.title}>My Bookings</Text>
          <Text style={styles.subtitle}>
            Keep track of your tutoring sessions and reservations.
          </Text>

          <View style={styles.emptyCard}>
            <Ionicons
              name="person-circle-outline"
              size={55}
              color="#2563EB"
            />
            <Text style={styles.emptyTitle}>Guest Account</Text>
            <Text style={styles.emptyDescription}>
              Please log in to view and manage your tutoring bookings.
            </Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  if (bookingsLoading || sessionsLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusView
          type="loading"
          message="Loading your bookings..."
        />
      </SafeAreaView>
    );
  }

  if (bookingsError || sessionsError) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusView
          type="error"
          message={
            bookingError instanceof Error
              ? bookingError.message
              : 'Unable to load your bookings. Please try again.'
          }
        />

        <Text
          style={styles.retryText}
          onPress={() => {
            refetchBookings();
            refetchSessions();
          }}
        >
          Try Again
        </Text>
      </SafeAreaView>
    );
  }

  const myBookings = bookings ?? [];
  const availableSessions = sessions ?? [];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>My Bookings</Text>
        <Text style={styles.subtitle}>
          Keep track of your tutoring sessions and reservations.
        </Text>

        {myBookings.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.iconContainer}>
              <Ionicons
                name="calendar-outline"
                size={42}
                color="#2563EB"
              />
            </View>

            <Text style={styles.emptyTitle}>No Bookings Yet</Text>

            <Text style={styles.emptyDescription}>
              You haven't booked any tutoring sessions yet.
              Explore available sessions and find a tutor
              who can help you with your studies.
            </Text>
          </View>
        ) : (
          <>
            <Text style={styles.bookingCount}>
              Your Reservations ({myBookings.length})
            </Text>

            {myBookings.map((booking) => {
              const session = availableSessions.find(
                (item) => item.id === booking.session_id,
              );

              return (
                <View key={booking.id} style={styles.bookingCard}>
                  <View style={styles.bookingHeader}>
                    <View style={styles.bookingIcon}>
                      <Ionicons
                        name="calendar"
                        size={22}
                        color="#2563EB"
                      />
                    </View>

                    <View style={styles.bookingHeaderText}>
                      <Text style={styles.sessionTitle}>
                        {session?.subject ?? 'Tutoring Session'}
                      </Text>
                      <Text style={styles.tutorName}>
                        {session
                          ? `Tutor: ${session.tutor}`
                          : 'Session information unavailable'}
                      </Text>
                    </View>

                    <View
                      style={[
                        styles.statusBadge,
                        booking.checked_in && styles.checkedInBadge,
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          booking.checked_in && styles.checkedInText,
                        ]}
                      >
                        {booking.checked_in ? 'Checked In' : 'Booked'}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.divider} />

                  <View style={styles.detailRow}>
                    <Ionicons
                      name="time-outline"
                      size={18}
                      color="#64748B"
                    />
                    <Text style={styles.detailText}>
                      {session
                        ? `${session.day}, ${session.start_time} - ${session.end_time}`
                        : 'Schedule unavailable'}
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Ionicons
                      name="location-outline"
                      size={18}
                      color="#64748B"
                    />
                    <Text style={styles.detailText}>
                      {session?.room ?? 'Room unavailable'}
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Ionicons
                      name="book-outline"
                      size={18}
                      color="#64748B"
                    />
                    <Text style={styles.detailText}>
                      Topic: {booking.topic}
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Ionicons
                      name="card-outline"
                      size={18}
                      color="#64748B"
                    />
                    <Text style={styles.detailText}>
                      Student ID: {booking.student_id}
                    </Text>
                  </View>

                  {!booking.checked_in && session && (
                    <Pressable
                      style={[
                        styles.checkInButton,
                        (checkingBookingId !== null || checkInMutation.isPending) &&
                          styles.disabledButton,
                      ]}
                      disabled={checkingBookingId !== null || checkInMutation.isPending}
                      onPress={() =>
                        handleCheckIn(booking.id, session)
                      }
                    >
                      <Ionicons
                        name="location"
                        size={18}
                        color="#FFFFFF"
                      />
                      <Text style={styles.checkInButtonText}>
                        {checkingBookingId === booking.id
                          ? checkInMutation.isPending
                            ? 'Saving Check-in...'
                            : 'Getting Location...'
                          : 'Check In'}
                      </Text>
                    </Pressable>
                  )}

                  {!booking.checked_in && session && (
                    <Pressable
                      style={[
                        styles.reminderButton,
                        reminders[booking.id] && styles.cancelReminderButton,
                        (processingBookingId !== null || remindersLoading) &&
                          styles.reminderDisabled,
                      ]}
                      disabled={
                        processingBookingId !== null || remindersLoading
                      }
                      onPress={async () => {
                        try {
                          const result = await toggleReminder(
                            booking.id,
                            session,
                          );

                          Alert.alert(
                            result === 'scheduled'
                              ? 'Reminder Scheduled'
                              : 'Reminder Cancelled',
                            result === 'scheduled'
                              ? 'You will receive a notification 30 minutes before this tutoring session.'
                              : 'Your session reminder has been cancelled.',
                          );
                        } catch (error) {
                          Alert.alert(
                            'Reminder Error',
                            error instanceof Error
                              ? error.message
                              : 'Unable to update your session reminder.',
                          );
                        }
                      }}
                    >
                      <Ionicons
                        name={reminders[booking.id] ? 'notifications-off-outline' : 'notifications-outline'}
                        size={18}
                        color={reminders[booking.id] ? '#B45309' : '#2563EB'}
                      />
                      <Text
                        style={[
                          styles.reminderButtonText,
                          reminders[booking.id] && styles.cancelReminderText,
                        ]}
                      >
                        {processingBookingId === booking.id
                          ? 'Updating Reminder...'
                          : reminders[booking.id]
                            ? 'Cancel Reminder'
                            : 'Remind Me'}
                      </Text>
                    </Pressable>
                  )}

                  {booking.checked_in && (
                    <View style={styles.successMessage}>
                      <Ionicons
                        name="checkmark-circle"
                        size={18}
                        color="#15803D"
                      />
                      <Text style={styles.successMessageText}>
                        Your attendance has been recorded.
                      </Text>
                    </View>
                  )}
                </View>
              );
            })}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FB',
  },
  content: {
    padding: 20,
    paddingBottom: 35,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#111827',
  },
  subtitle: {
    marginTop: 8,
    fontSize: 14,
    color: '#64748B',
    lineHeight: 21,
  },
  emptyCard: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 25,
    marginTop: 20,
  },
  iconContainer: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 10,
  },
  emptyDescription: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 22,
  },
  bookingCount: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
    marginTop: 25,
    marginBottom: 14,
  },
  bookingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  bookingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bookingIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookingHeaderText: {
    flex: 1,
    marginLeft: 12,
  },
  sessionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#111827',
  },
  tutorName: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 4,
  },
  statusBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 20,
  },
  statusText: {
    color: '#15803D',
    fontSize: 11,
    fontWeight: '700',
  },
  checkedInBadge: {
    backgroundColor: '#DBEAFE',
  },
  checkedInText: {
    color: '#1D4ED8',
  },
  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 14,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  detailText: {
    flex: 1,
    marginLeft: 9,
    fontSize: 13,
    color: '#475569',
  },
  checkInButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2563EB',
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 10,
  },
  checkInButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    marginLeft: 8,
  },
  disabledButton: {
    backgroundColor: '#94A3B8',
    opacity: 0.85,
  },
  reminderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EFF6FF',
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  cancelReminderButton: {
    backgroundColor: '#FFFBEB',
    borderColor: '#FDE68A',
  },
  reminderButtonText: {
    color: '#2563EB',
    fontSize: 14,
    fontWeight: '700',
    marginLeft: 8,
  },
  cancelReminderText: {
    color: '#B45309',
  },
  reminderDisabled: {
    opacity: 0.5,
  },
  successMessage: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    padding: 11,
    borderRadius: 9,
    marginTop: 12,
  },
  successMessageText: {
    color: '#15803D',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 8,
  },
  retryText: {
    color: '#2563EB',
    textAlign: 'center',
    fontWeight: '700',
    marginBottom: 20,
  },
});
