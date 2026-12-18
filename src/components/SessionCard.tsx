import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { TutorSession } from '../types/tutoring';

type SessionCardProps = {
  session: TutorSession;
  availableSeats: number | null;
  onPress: () => void;
};

export default function SessionCard({
  session,
  availableSeats,
  onPress,
}: SessionCardProps) {
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View
        style={[
          styles.colorBar,
          { backgroundColor: session.color },
        ]}
      />

      <View style={styles.content}>
        <Text style={styles.category}>{session.category}</Text>

        <Text style={styles.subject}>{session.subject}</Text>

        <Text style={styles.tutor}>
          Tutor: {session.tutor}
        </Text>

        <Text style={styles.schedule}>
          {session.day} • {session.start_time}–{session.end_time}
        </Text>

        <Text style={styles.room}>{session.room}</Text>

        <Text
          style={[
            styles.seats,
            availableSeats === 0 && styles.full,
          ]}
        >
          {availableSeats === null
            ? 'Availability unavailable'
            : availableSeats > 0
              ? `Available seats: ${availableSeats}`
              : 'Fully booked'}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 14,
    overflow: 'hidden',
    elevation: 2,
  },
  colorBar: {
    width: 6,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  category: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 4,
  },
  subject: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 4,
  },
  tutor: {
    fontSize: 14,
    color: '#475569',
    marginBottom: 6,
  },
  schedule: {
    fontSize: 14,
    color: '#475569',
    marginBottom: 4,
  },
  room: {
    fontSize: 13,
    color: '#64748B',
    marginBottom: 8,
  },
  seats: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#2563EB',
  },
  full: {
    color: '#DC2626',
  },
});