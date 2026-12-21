import React from 'react';
import { Alert } from 'react-native';
import {
  render,
  fireEvent,
  cleanup,
} from '@testing-library/react-native';

import BookSessionScreen from '../../screens/BookSessionScreen';
import { sessions } from '../../data/sessions';
import { useAuth } from '../../context/AuthContext';
import { useSessions } from '../../hooks/useSessions';

jest.mock('../../context/AuthContext.tsx', () => ({
  useAuth: jest.fn(),
}));


jest.mock('../../hooks/useSessions.ts', () => ({
  useSessions: jest.fn(),
}));

jest.mock('@tanstack/react-query', () => ({
  useMutation: jest.fn(() => ({
    mutate: jest.fn(),
    isPending: false,
  })),
  useQueryClient: jest.fn(() => ({
    invalidateQueries: jest.fn(),
  })),
}));

jest.mock('../../services/bookingsApi', () => ({
  createBooking: jest.fn(),
}));

const mockNavigation = {
  navigate: jest.fn(),
  goBack: jest.fn(),
};

const mockSession = sessions[0];

describe('BookSessionScreen', () => {
    afterEach(async () => {
    await cleanup();
    jest.restoreAllMocks();
});
 
    beforeEach(() => {
    jest.clearAllMocks();

    jest.spyOn(Alert, 'alert').mockImplementation(() => {});

    (useAuth as jest.Mock).mockReturnValue({
      user: {
        id: 'user-123',
        user_metadata: {
          student_id: '1234567890',
        },
      },
    });

    (useSessions as jest.Mock).mockReturnValue({
      data: sessions,
    });
  });

  const renderScreen = async (sessionId = mockSession.id) => {
    const result = await render(
      <BookSessionScreen
        navigation={mockNavigation as never}
        route={{
          params: { sessionId },
        } as never}
      />,
    );

    return result;
  };

  it('displays the selected tutoring session', async () => {
    const result = await renderScreen();

    expect(result.getByText('Book a Session')).toBeTruthy();
    expect(result.getByText(mockSession.subject)).toBeTruthy();
    expect(result.getByText(`Tutor: ${mockSession.tutor}`)).toBeTruthy();
    expect(result.getByText('Selected Tutoring Session')).toBeTruthy();
  });

  it('displays the booking form fields', async () => {
    const result = await renderScreen();

    expect(result.getByText('Student ID')).toBeTruthy();
    expect(result.getByText('Topic or Subject to Discuss')).toBeTruthy();

    expect(
      result.getByPlaceholderText('Enter your 10-digit student ID'),
    ).toBeTruthy();

    expect(
      result.getByPlaceholderText('What do you need help with?'),
    ).toBeTruthy();

    expect(result.getByText('Confirm Booking')).toBeTruthy();
  });

  it('shows an error when the student ID is invalid', async () => {
  const result = await renderScreen();

  await fireEvent.changeText(
    result.getByPlaceholderText('Enter your 10-digit student ID'),
    '123',
  );

  await fireEvent.changeText(
    result.getByPlaceholderText('What do you need help with?'),
    'Java programming',
  );

  await fireEvent.press(result.getByText('Confirm Booking'));

  expect(
    result.getByText('Please enter a valid 10-digit student ID.'),
  ).toBeTruthy();
});

it('shows an error when the topic is empty', async () => {
  const result = await renderScreen();

  await fireEvent.changeText(
    result.getByPlaceholderText('Enter your 10-digit student ID'),
    '1234567890',
  );

  await fireEvent.press(result.getByText('Confirm Booking'));

  expect(
    result.getByText('Please enter the topic you need help with.'),
  ).toBeTruthy();
});


it('shows a not found message when the session does not exist', async () => {
  (useSessions as jest.Mock).mockReturnValueOnce({
    data: [],
  });

  const result = await renderScreen(-1);

  expect(result.getByText('Session Not Found')).toBeTruthy();

  expect(
    result.getByText(
      'The selected tutoring session could not be found.',
    ),
  ).toBeTruthy();
});
});