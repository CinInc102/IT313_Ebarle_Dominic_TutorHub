import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import PrimaryButton from '../components/PrimaryButton';
import StatusView from '../components/StatusView';
import { sessions } from '../data/sessions';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'SessionDetails'
>;

export default function SessionDetailsScreen({
  navigation,
  route,
}: Props) {
  const { sessionId } = route.params;

  const session = sessions.find(
    (item) => item.id === sessionId,
  );

  if (!session) {
    return (
      <StatusView
        type="error"
        message="Tutoring session not found."
      />
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View
        style={[
          styles.banner,
          { backgroundColor: session.color },
        ]}
      >
        <Text style={styles.category}>
          {session.category}
        </Text>

        <Text style={styles.subject}>
          {session.subject}
        </Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.sectionTitle}>
          About this session
        </Text>

        <Text style={styles.description}>
          {session.description}
        </Text>

        <Text style={styles.sectionTitle}>
          Tutor Information
        </Text>

        <Text style={styles.detail}>
          Tutor: {session.tutor}
        </Text>

        <Text style={styles.sectionTitle}>
          Schedule
        </Text>

        <Text style={styles.detail}>
          Day: {session.day}
        </Text>

        <Text style={styles.detail}>
          Time: {session.start_time} – {session.end_time}
        </Text>

        <Text style={styles.sectionTitle}>
          Location
        </Text>

        <Text style={styles.detail}>
          {session.room}
        </Text>

        <Text style={styles.sectionTitle}>
          Availability
        </Text>

        <Text style={styles.seats}>
          {session.seats} available seats
        </Text>

        <PrimaryButton
          title="Book This Session"
          onPress={() =>
            navigation.navigate('BookSession', {
              sessionId: session.id,
            })
          }
          disabled={session.seats <= 0}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FB',
  },
  banner: {
    padding: 24,
    minHeight: 150,
    justifyContent: 'center',
  },
  category: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  subject: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '800',
  },
  content: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
    marginTop: 20,
    marginBottom: 8,
  },
  description: {
    fontSize: 15,
    color: '#475569',
    lineHeight: 23,
  },
  detail: {
    fontSize: 15,
    color: '#475569',
    marginBottom: 7,
  },
  seats: {
    fontSize: 15,
    fontWeight: '700',
    color: '#2563EB',
    marginBottom: 24,
  },
});