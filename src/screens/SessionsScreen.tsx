import React, { useMemo, useState } from 'react';
import {
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import FilterChip from '../components/FilterChip';
import SessionCard from '../components/SessionCard';
import StatusView from '../components/StatusView';

import { useFilterStore } from '../store/useFilterStore';
import { useSessions } from '../hooks/useSessions';
import { useSessionAvailability } from '../hooks/useSessionAvailability';

import type { Category } from '../types/tutoring';
import type {
  MainTabParamList,
  RootStackParamList,
} from '../navigation/types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Sessions'>,
  NativeStackScreenProps<RootStackParamList>
>;

const categories: Array<Category | 'All'> = [
  'All',
  'Programming',
  'Math',
  'Science',
  'Languages',
  'Business',
];

export default function SessionsScreen({ navigation }: Props) {
  const selectedCategory = useFilterStore(
    (state) => state.selectedCategory,
  );

  const setSelectedCategory = useFilterStore(
    (state) => state.setSelectedCategory,
  );

  const [search, setSearch] = useState('');

  const {
    data: sessions = [],
    isLoading: sessionsLoading,
    isError: sessionsIsError,
    error: sessionsError,
    refetch: refetchSessions,
  } = useSessions();

  const {
    data: availability = [],
    isLoading: availabilityLoading,
    isError: availabilityIsError,
    error: availabilityError,
    refetch: refetchAvailability,
  } = useSessionAvailability();

  const availabilityBySession = useMemo(() => {
    return new Map(
      availability.map((item) => [
        item.session_id,
        item.available_seats,
      ]),
    );
  }, [availability]);

  const filteredSessions = useMemo(() => {
    return sessions.filter((session) => {
      const matchesCategory =
        selectedCategory === 'All' ||
        session.category === selectedCategory;

      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        session.subject.toLowerCase().includes(searchText) ||
        session.tutor.toLowerCase().includes(searchText);

      return matchesCategory && matchesSearch;
    });
  }, [sessions, selectedCategory, search]);

  if (sessionsLoading || availabilityLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusView
          type="loading"
          message="Loading tutoring sessions..."
        />
      </SafeAreaView>
    );
  }

  if (sessionsIsError || availabilityIsError) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusView
          type="error"
          message={
            sessionsError?.message ||
            availabilityError?.message ||
            'Unable to load tutoring sessions.'
          }
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>TutorHub</Text>
        <Text style={styles.subtitle}>
          Find a peer tutor for your next study session.
        </Text>
      </View>

      <TextInput
        style={styles.searchInput}
        placeholder="Search subjects or tutors..."
        placeholderTextColor="#94A3B8"
        value={search}
        onChangeText={setSearch}
      />

      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={categories}
        keyExtractor={(item) => item}
        renderItem={({ item }) => (
          <FilterChip
            label={item}
            selected={selectedCategory === item}
            onPress={() => setSelectedCategory(item)}
          />
        )}
        style={styles.filters}
        contentContainerStyle={styles.filterContent}
      />

      <Text style={styles.sectionTitle}>
        Available Sessions ({filteredSessions.length})
      </Text>

      <FlatList
        data={filteredSessions}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <SessionCard
            session={item}
            availableSeats={
              availabilityBySession.get(item.id) ?? null
            }
            onPress={() => {
              navigation.navigate('SessionDetails', {
                sessionId: item.id,
              });
            }}
          />
        )}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <StatusView
            type="empty"
            message="No tutoring sessions found."
          />
        }
      />

      <Text
        style={styles.refreshButton}
        onPress={() => {
          void Promise.all([
            refetchSessions(),
            refetchAvailability(),
          ]);
        }}
      >
        Refresh sessions
      </Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FB',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#111827',
  },
  subtitle: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 5,
  },
  searchInput: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginVertical: 12,
    paddingHorizontal: 15,
    paddingVertical: 13,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    fontSize: 14,
    color: '#111827',
  },
  filters: {
    height: 56,
    flexGrow: 0,
    marginBottom: 12,
  },
  filterContent: {
    alignItems: 'center',
    paddingLeft: 20,
    paddingRight: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginHorizontal: 20,
    marginBottom: 12,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  refreshButton: {
    color: '#2563EB',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    padding: 12,
  },
});