import { useQuery } from '@tanstack/react-query';

import { supabase } from '../services/supabase';

export type SessionAvailability = {
  session_id: number;
  booked_seats: number;
  available_seats: number;
};

export function useSessionAvailability() {
  return useQuery({
    queryKey: ['sessionAvailability'],
    queryFn: async (): Promise<SessionAvailability[]> => {
      const { data, error } = await supabase.rpc(
        'get_session_availability',
      );

      if (error) {
        throw new Error(error.message);
      }

      return (data ?? []) as SessionAvailability[];
    },
    staleTime: 30 * 1000,
  });
}