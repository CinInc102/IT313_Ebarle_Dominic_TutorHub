import { supabase } from './supabase';
import { hasConflict } from '../utils/hasConflict';
import type { Booking, TutorSession } from '../types/tutoring';

export type CreateBookingInput = {
  session_id: number;
  student_id: string;
  topic: string;
};

export async function fetchBookings(): Promise<Booking[]> {
  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as Booking[];
}

export async function createBooking(
  input: CreateBookingInput,
): Promise<Booking> {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    throw new Error('You must be logged in to book a session.');
  }

  const { data: newSessionData, error: sessionError } =
    await supabase
      .from('tutor_sessions')
      .select('*')
      .eq('id', input.session_id)
      .single();

  if (sessionError || !newSessionData) {
    throw new Error('The selected tutoring session was not found.');
  }

  const newSession = newSessionData as TutorSession;

  const { data: existingBookings, error: bookingsError } =
    await supabase
      .from('bookings')
      .select('id, session_id')
      .eq('user_id', user.id);

  if (bookingsError) {
    throw new Error(bookingsError.message);
  }

  const bookedSessionIds = (existingBookings ?? []).map(
    (booking) => booking.session_id,
  );

  if (bookedSessionIds.includes(input.session_id)) {
    throw new Error('You have already booked this tutoring session.');
  }

  if (bookedSessionIds.length > 0) {
    const { data: existingSessions, error: existingSessionsError } =
      await supabase
        .from('tutor_sessions')
        .select('*')
        .in('id', bookedSessionIds);

    if (existingSessionsError) {
      throw new Error(existingSessionsError.message);
    }

    const conflictingSession = (
      (existingSessions ?? []) as TutorSession[]
    ).find((existingSession) =>
      hasConflict(newSession, existingSession),
    );

    if (conflictingSession) {
      throw new Error(
        `Schedule conflict! You already have a booking for ${conflictingSession.subject} on ${conflictingSession.day}, ${conflictingSession.start_time} - ${conflictingSession.end_time}. Please choose another session.`,
      );
    }
  }

  const { data, error } = await supabase.rpc(
    'reserve_tutoring_session',
    {
      p_session_id: input.session_id,
      p_student_id: input.student_id,
      p_topic: input.topic,
    },
  );

  if (error) {
    throw new Error(error.message);
  }

  return data as Booking;
}

export async function checkInBooking(bookingId: number): Promise<Booking> {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    throw new Error('You must be logged in to check in.');
  }

  const { data, error } = await supabase
    .from('bookings')
    .update({ checked_in: true })
    .eq('id', bookingId)
    .eq('user_id', user.id)
    .select('*')
    .single();

  if (error || !data) {
    throw new Error(
      error?.message ?? 'Unable to check in to this booking.',
    );
  }

  return data as Booking;
}
