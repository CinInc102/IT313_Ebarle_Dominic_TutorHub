import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type { TutorSession } from '../types/tutoring';

type SessionCardProps = {
  session: TutorSession;
  onPress: () => void;
};

export default function SessionCard({
  session,
  onPress,
}: SessionCardProps) {
  return (
    <Pressable
      style={styles.card}
      onPress={onPress}
    >
      <View
        style={[
          styles.colorBar,
          { backgroundColor: session.color },
        ]}
      />

      <View style={styles.content}>
        <Text style={styles.category}>
          {session.category}
        </Text>

        <Text style={styles.subject}>
          {session.subject}
        </Text>

        <Text style={styles.tutor}>
          Tutor: {session.tutor}
        </Text>

        <Text style={styles.schedule}>
          {session.day} • {session.start_time}–{session.end_time}
        </Text>

        <Text style={styles.room}>
          {session.room}
        </Text>

        <Text style={styles.seats}>
          Available seats: {session.seats}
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
    fontWeight: '600',
    color: '#64748B',
    marginBottom: 5,
  },
  subject: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 5,
  },
  tutor: {
    fontSize: 14,
    color: '#475569',
    marginBottom: 8,
  },
  schedule: {
    fontSize: 14,
    color: '#334155',
    marginBottom: 4,
  },
  room: {
    fontSize: 13,
    color: '#64748B',
    marginBottom: 8,
  },
  seats: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2563EB',
  },
});