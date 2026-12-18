import { supabase } from './supabase';

export type SessionAvailability = {
  session_id: number;
  booked_seats: number;
  available_seats: number;
};

export async function fetchSessionAvailability(): Promise<
  SessionAvailability[]
> {
  const { data, error } = await supabase.rpc(
    'get_session_availability',
  );

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as SessionAvailability[];
}