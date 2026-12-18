import { useQuery } from '@tanstack/react-query';

import { useAuth } from '../context/AuthContext';
import { fetchMyProfile } from '../services/profileApi';

export function useProfile() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['profile', user?.id],
    queryFn: fetchMyProfile,
    enabled: Boolean(user),
    staleTime: 1000 * 60 * 5,
  });
}