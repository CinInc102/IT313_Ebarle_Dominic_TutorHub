
import React from 'react';
import { render, screen } from '@testing-library/react-native';

import SessionsScreen from '../../screens/SessionsScreen';
import { useSessions } from '../../hooks/useSessions';
import { useSessionAvailability } from '../../hooks/useSessionAvailability';

jest.mock('../../hooks/useSessions', () => ({
  useSessions: jest.fn(),
}));

jest.mock('../../hooks/useSessionAvailability', () => ({
  useSessionAvailability: jest.fn(),
}));

const mockNavigation = {
  navigate: jest.fn(),
};

const mockSession = {
  id: 1,
  subject: 'Data Structures',
  tutor: 'Ana Cruz',
  category: 'Programming' as const,
  description: 'Learn data structures.',
  day: 'Mon' as const,
  start_time: '15:00',
  end_time: '16:30',
  room: 'ICT Building, Lab 2',
  lat: 8.4542,
  lng: 124.6319,
  seats: 5,
  color: '#2563EB',
};

describe('SessionsScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    (useSessions as jest.Mock).mockReturnValue({
      data: [mockSession],
      isLoading: false,
      isError: false,
      error: null,
      refetch: jest.fn(),
    });

    (useSessionAvailability as jest.Mock).mockReturnValue({
      data: [
        {
          session_id: 1,
          booked_seats: 2,
          available_seats: 3,
        },
      ],
      isLoading: false,
      isError: false,
      error: null,
      refetch: jest.fn(),
    });
  });

  it('displays available tutoring sessions', async () => {
    await render(
      <SessionsScreen
        navigation={mockNavigation as never}
        route={{} as never}
      />,
    );

    expect(screen.getByText('TutorHub')).toBeTruthy();
    expect(screen.getByText('Data Structures')).toBeTruthy();
    expect(screen.getByText(/Ana Cruz/)).toBeTruthy();
  });

  it('displays the correct number of available sessions', async () => {
    await render(
      <SessionsScreen
        navigation={mockNavigation as never}
        route={{} as never}
      />,
    );

    expect(screen.getByText('Available Sessions (1)')).toBeTruthy();
  });

  it('displays the search input', async () => {
    await render(
      <SessionsScreen
        navigation={mockNavigation as never}
        route={{} as never}
      />,
    );

    expect(
      screen.getByPlaceholderText('Search subjects or tutors...'),
    ).toBeTruthy();
  });
});
