import type { TutorSession, Category } from '../types/tutoring';

export function filterSessions(
  sessions: TutorSession[],
  category: Category | 'All',
  searchQuery: string,
): TutorSession[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return sessions.filter((session) => {
    const matchesCategory =
      category === 'All' || session.category === category;

    const matchesSearch =
      normalizedQuery === '' ||
      session.subject.toLowerCase().includes(normalizedQuery) ||
      session.tutor.toLowerCase().includes(normalizedQuery) ||
      session.category.toLowerCase().includes(normalizedQuery);

    return matchesCategory && matchesSearch;
  });
}