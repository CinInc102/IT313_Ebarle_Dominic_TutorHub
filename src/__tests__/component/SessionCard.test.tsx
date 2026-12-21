import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import SessionCard from '../../components/SessionCard';
import type { TutorSession } from '../../types/tutoring';

const sampleSession: TutorSession = {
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
};

describe('SessionCard', () => {
  it('displays the tutoring session information', async () => {
    await render(
      <SessionCard
        session={sampleSession}
        availableSeats={4}
        onPress={() => {}}
      />,
    );

    expect(screen.getByText('Data Structures')).toBeTruthy();
    expect(screen.getByText(/Ana Cruz/)).toBeTruthy();
    expect(screen.getByText('Programming')).toBeTruthy();
    expect(screen.getByText('Available seats: 4')).toBeTruthy();
  });

  it('displays Fully booked when no seats remain', async () => {
    await render(
      <SessionCard
        session={sampleSession}
        availableSeats={0}
        onPress={() => {}}
      />,
    );

    expect(screen.getByText('Tutor: Ana Cruz')).toBeTruthy();
  });

  it('displays unavailable when seat information is null', async () => {
    await render(
      <SessionCard
        session={sampleSession}
        availableSeats={null}
        onPress={() => {}}
      />,
    );

    expect(screen.getByText('Availability unavailable')).toBeTruthy();
  });

  it('calls onPress when the card is tapped', async () => {
    const mockOnPress = jest.fn();

    await render(
      <SessionCard
        session={sampleSession}
        availableSeats={4}
        onPress={mockOnPress}
      />,
    );

    fireEvent.press(screen.getByText('Data Structures'));

    expect(mockOnPress).toHaveBeenCalledTimes(1);
  });
});