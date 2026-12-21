import type { TutorSession } from '../types/tutoring';

export function hasConflict(
  newSession: TutorSession,
  existingSession: TutorSession,
): boolean {
  if (newSession.day !== existingSession.day) {
    return false;
  }

  return (
    newSession.start_time < existingSession.end_time &&
    existingSession.start_time < newSession.end_time
  );
}
