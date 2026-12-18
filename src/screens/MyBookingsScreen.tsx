import React from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../context/AuthContext';
import { useBookings } from '../hooks/useBookings';
import { useSessions } from '../hooks/useSessions';
import StatusView from '../components/StatusView';

export default function MyBookingsScreen() {
  const { user } = useAuth();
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

                    <View style={styles.statusBadge}>
                      <Text style={styles.statusText}>Booked</Text>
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
  retryText: {
    color: '#2563EB',
    textAlign: 'center',
    fontWeight: '700',
    marginBottom: 20,
  },
});