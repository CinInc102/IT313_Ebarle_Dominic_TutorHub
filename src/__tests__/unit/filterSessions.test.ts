import { filterSessions } from '../../utils/filterSessions';
import type { TutorSession } from '../../types/tutoring';

const sampleSessions: TutorSession[] = [
  {
    id: 1,
    subject: 'Data Structures',
    tutor: 'Ana Cruz',
    category: 'Programming',
    description: 'Practice session',
    day: 'Mon',
    start_time: '15:00',
    end_time: '16:30',
    room: 'ICT Building, Lab 2',
    lat: 8.4542,
    lng: 124.6319,
    seats: 5,
    color: '#2563EB',
  },
  {
    id: 2,
    subject: 'Calculus 1',
    tutor: 'Miguel Santos',
    category: 'Math',
    description: 'Calculus practice',
    day: 'Mon',
    start_time: '15:30',
    end_time: '17:00',
    room: 'Science Hall, Room 201',
    lat: 8.4549,
    lng: 124.6325,
    seats: 8,
    color: '#7C3AED',
  },
];

describe('filterSessions', () => {
  it('returns all sessions when category is All and search is empty', () => {
    const result = filterSessions(sampleSessions, 'All', '');

    expect(result).toHaveLength(2);
  });

  it('filters sessions by category', () => {
    const result = filterSessions(sampleSessions, 'Programming', '');

    expect(result).toHaveLength(1);
    expect(result[0].subject).toBe('Data Structures');
  });

  it('searches sessions by subject', () => {
    const result = filterSessions(sampleSessions, 'All', 'calculus');

    expect(result).toHaveLength(1);
    expect(result[0].subject).toBe('Calculus 1');
  });

  it('searches sessions by tutor name', () => {
    const result = filterSessions(sampleSessions, 'All', 'ana cruz');

    expect(result).toHaveLength(1);
    expect(result[0].tutor).toBe('Ana Cruz');
  });
});