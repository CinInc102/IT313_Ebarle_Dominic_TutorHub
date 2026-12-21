import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';

import SessionDetailsScreen from '../../screens/SessionDetailsScreen';
import { sessions } from '../../data/sessions';

const mockNavigate = jest.fn();

const mockNavigation = {
  navigate: mockNavigate,
};

describe('SessionDetailsScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('displays the selected tutoring session details', async () => {
    const session = sessions[0];

    await render(
      <SessionDetailsScreen
        navigation={mockNavigation as never}
        route={{
          params: { sessionId: session.id },
        } as never}
      />,
    );

    expect(screen.getByText(session.subject)).toBeTruthy();
    expect(screen.getByText(session.category)).toBeTruthy();
    expect(screen.getByText(session.description)).toBeTruthy();
  });

  it('displays tutor and schedule information', async () => {
    const session = sessions[0];

    await render(
      <SessionDetailsScreen
        navigation={mockNavigation as never}
        route={{
          params: { sessionId: session.id },
        } as never}
      />,
    );

    expect(screen.getByText(`Tutor: ${session.tutor}`)).toBeTruthy();
    expect(screen.getByText(`Day: ${session.day}`)).toBeTruthy();
    expect(
      screen.getByText(
        `Time: ${session.start_time} – ${session.end_time}`,
      ),
    ).toBeTruthy();
    expect(screen.getByText(session.room)).toBeTruthy();
  });

  it('navigates to booking when the booking button is pressed', async () => {
    const session = sessions[0];

    await render(
      <SessionDetailsScreen
        navigation={mockNavigation as never}
        route={{
          params: { sessionId: session.id },
        } as never}
      />,
    );

    fireEvent.press(screen.getByText('Book This Session'));

    expect(mockNavigate).toHaveBeenCalledWith('BookSession', {
      sessionId: session.id,
    });
  });

  it('displays an error when the session does not exist', async () => {
    await render(
      <SessionDetailsScreen
        navigation={mockNavigation as never}
        route={{
          params: { sessionId: -1 },
        } as never}
      />,
    );

    expect(
      screen.getByText('Tutoring session not found.'),
    ).toBeTruthy();
  });
});