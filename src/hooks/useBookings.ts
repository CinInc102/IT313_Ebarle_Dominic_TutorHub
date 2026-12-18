import { useQuery } from '@tanstack/react-query';

import { useAuth } from '../context/AuthContext';
import { fetchBookings } from '../services/bookingsApi';

export function useBookings() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['bookings', user?.id],
    queryFn: fetchBookings,
    enabled: Boolean(user),
    staleTime: 1000 * 60,
  });
}