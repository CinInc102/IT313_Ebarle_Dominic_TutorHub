import React, { useMemo, useState } from 'react';
import {
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import FilterChip from '../components/FilterChip';
import SessionCard from '../components/SessionCard';
import StatusView from '../components/StatusView';
import { sessions } from '../data/sessions';
import type { Category } from '../types/tutoring';

const categories: Array<Category | 'All'> = [
  'All',
  'Programming',
  'Math',
  'Science',
  'Languages',
  'Business',
];

export default function SessionsScreen() {
  const [selectedCategory, setSelectedCategory] =
    useState<Category | 'All'>('All');

  const [search, setSearch] = useState('');

  const filteredSessions = useMemo(() => {
    return sessions.filter((session) => {
      const matchesCategory =
        selectedCategory === 'All' ||
        session.category === selectedCategory;

      const searchText = search.toLowerCase();

      const matchesSearch =
        session.subject.toLowerCase().includes(searchText) ||
        session.tutor.toLowerCase().includes(searchText);

      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, search]);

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
            onPress={() => {
              console.log('Selected session:', item.id);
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
    paddingLeft: 20,
    maxHeight: 45,
    marginBottom: 16,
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
});