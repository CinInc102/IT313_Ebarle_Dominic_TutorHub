import React, { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';

import FormField from '../components/FormField';
import PrimaryButton from '../components/PrimaryButton';

import { useAuth } from '../context/AuthContext';
import { useSessions } from '../hooks/useSessions';
import { createBooking } from '../services/bookingsApi';

import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'BookSession'
>;

export default function BookSessionScreen({
  route,
  navigation,
}: Props) {
  const { sessionId } = route.params;

  const { user } = useAuth();
  const { data: sessions = [] } = useSessions();

  const queryClient = useQueryClient();

  const session = sessions.find(
    (item) => item.id === sessionId,
  );

  const [studentId, setStudentId] = useState('');
  const [topic, setTopic] = useState('');

  const [studentIdError, setStudentIdError] = useState('');
  const [topicError, setTopicError] = useState('');

  useEffect(() => {
    const savedStudentId = user?.user_metadata?.student_id;

    if (typeof savedStudentId === 'string') {
      setStudentId(savedStudentId);
    }
  }, [user]);

  const bookingMutation = useMutation({
    mutationFn: () =>
      createBooking({
        session_id: sessionId,
        student_id: studentId.trim(),
        topic: topic.trim(),
      }),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ['bookings', user?.id],
        }),
        queryClient.invalidateQueries({
          queryKey: ['sessionAvailability'],
        }),
      ]);

      Alert.alert(
        'Booking Successful',
        'Your tutoring session has been booked successfully.',
        [
          {
            text: 'View My Bookings',
            onPress: () => {
              navigation.navigate('MainTabs', {
                screen: 'MyBookings',
              });
            },
          },
        ],
      );
    },

    onError: (error: Error) => {
      Alert.alert('Booking Failed', error.message);
    },
  });

  const handleBooking = () => {
    setStudentIdError('');
    setTopicError('');

    if (!user) {
      Alert.alert(
        'Login Required',
        'Please log in before booking a tutoring session.',
      );
      return;
    }

    let hasError = false;

    if (!/^\d{10}$/.test(studentId.trim())) {
      setStudentIdError(
        'Please enter a valid 10-digit student ID.',
      );
      hasError = true;
    }

    if (!topic.trim()) {
      setTopicError('Please enter the topic you need help with.');
      hasError = true;
    }

    if (hasError) {
      return;
    }

    bookingMutation.mutate();
  };

  if (!session) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.title}>
            Session Not Found
          </Text>

          <Text style={styles.subtitle}>
            The selected tutoring session could not be found.
          </Text>

          <PrimaryButton
            title="Go Back"
            onPress={() => navigation.goBack()}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <Text style={styles.title}>
              Book a Session
            </Text>

            <Text style={styles.subtitle}>
              Complete the form to reserve your tutoring session.
            </Text>
          </View>

          <View style={styles.sessionCard}>
            <Text style={styles.cardLabel}>
              Selected Tutoring Session
            </Text>

            <Text style={styles.subject}>
              {session.subject}
            </Text>

            <Text style={styles.detail}>
              Tutor: {session.tutor}
            </Text>

            <Text style={styles.detail}>
              Schedule: {session.day} • {session.start_time}–
              {session.end_time}
            </Text>

            <Text style={styles.detail}>
              Location: {session.room}
            </Text>
          </View>

          <View style={styles.form}>
            <FormField
              label="Student ID"
              value={studentId}
              onChangeText={setStudentId}
              placeholder="Enter your 10-digit student ID"
              keyboardType="number-pad"
              maxLength={10}
              error={studentIdError}
            />

            <FormField
              label="Topic or Subject to Discuss"
              value={topic}
              onChangeText={setTopic}
              placeholder="What do you need help with?"
              multiline
              error={topicError}
            />

            <PrimaryButton
              title="Confirm Booking"
              onPress={handleBooking}
              loading={bookingMutation.isPending}
              disabled={bookingMutation.isPending}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: '#F5F7FB',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#111827',
  },
  subtitle: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 6,
    lineHeight: 21,
  },
  sessionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 18,
    marginBottom: 24,
    elevation: 2,
  },
  cardLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
    marginBottom: 8,
  },
  subject: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 10,
  },
  detail: {
    fontSize: 14,
    color: '#475569',
    marginBottom: 6,
  },
  form: {
    gap: 16,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
});