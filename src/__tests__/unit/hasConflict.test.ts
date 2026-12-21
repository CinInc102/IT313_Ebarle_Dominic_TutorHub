import { hasConflict } from '../../utils/hasConflict';
import type { TutorSession } from '../../types/tutoring';

const createSession = (
  overrides: Partial<TutorSession> = {},
): TutorSession => ({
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
  ...overrides,
});

describe('hasConflict', () => {
  it('detects overlapping sessions', () => {
    const first = createSession();

    const second = createSession({
      id: 2,
      subject: 'Calculus 1',
      start_time: '15:30',
      end_time: '17:00',
    });

    expect(hasConflict(second, first)).toBe(true);
  });

  it('allows sessions on different days', () => {
    const first = createSession();

    const second = createSession({
      id: 2,
      day: 'Tue',
    });

    expect(hasConflict(second, first)).toBe(false);
  });

  it('allows sessions that do not overlap', () => {
    const first = createSession();

    const second = createSession({
      id: 2,
      start_time: '16:30',
      end_time: '18:00',
    });

    expect(hasConflict(second, first)).toBe(false);
  });

  it('detects a session fully contained within another', () => {
    const first = createSession();

    const second = createSession({
      id: 2,
      start_time: '15:30',
      end_time: '16:00',
    });

    expect(hasConflict(second, first)).toBe(true);
  });
});