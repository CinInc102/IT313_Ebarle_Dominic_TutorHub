import React from 'react';
import { Alert } from 'react-native';
import {
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react-native';

import ProfileScreen from '../../screens/ProfileScreen';
import { useProfileStore } from '../../store/useProfileStore';
import { useAuth } from '../../context/AuthContext';
import { useProfile } from '../../hooks/useProfile';
import * as ImagePicker from 'expo-image-picker';

jest.mock('../../store/useProfileStore', () => ({
  useProfileStore: jest.fn(),
}));

jest.mock('../../context/AuthContext', () => ({
  useAuth: jest.fn(),
}));

jest.mock('../../hooks/useProfile', () => ({
  useProfile: jest.fn(),
}));

jest.mock('expo-image-picker', () => ({
  requestMediaLibraryPermissionsAsync: jest.fn(),
  requestCameraPermissionsAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
  launchCameraAsync: jest.fn(),
}));

jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({
    getParent: () => ({
      reset: jest.fn(),
    }),
  }),
}));

const mockUpdateProfile = jest.fn();
const mockResetProfile = jest.fn();

const mockProfileState = {
  profile: {
    fullName: 'Dominic Ebarle',
    studentId: '12345',
    course: 'BSIT',
    email: 'dominic@example.com',
    photoUri: null as string | null,
  },
  updateProfile: mockUpdateProfile,
  resetProfile: mockResetProfile,
};

describe('ProfileScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockProfileState.profile.photoUri = null;

    (useProfileStore as unknown as jest.Mock).mockImplementation(
      (selector) => selector(mockProfileState),
    );

    (useAuth as jest.Mock).mockReturnValue({
      user: null,
      signOut: jest.fn(),
    });

    (useProfile as jest.Mock).mockReturnValue({
      data: null,
      isLoading: false,
      isError: false,
      error: null,
      refetch: jest.fn(),
    });
  });

  it('displays the student profile information', async () => {
    await render(<ProfileScreen />);

    expect(screen.getByText('My Profile')).toBeTruthy();
    expect(screen.getAllByText('Dominic Ebarle').length).toBeGreaterThan(0);
    expect(screen.getByText('BSIT - Villanueva Campus')).toBeTruthy();
    expect(screen.getByText('12345')).toBeTruthy();
    expect(screen.getByText('Guest Account')).toBeTruthy();
  });

  it('displays the profile photo change button', async () => {
    await render(<ProfileScreen />);

    expect(
      screen.getByLabelText('Change profile picture'),
    ).toBeTruthy();

    expect(screen.getByText('Tap photo to change')).toBeTruthy();
  });

  it('updates the profile photo after selecting an image', async () => {
    (ImagePicker.requestMediaLibraryPermissionsAsync as jest.Mock)
      .mockResolvedValue({ granted: true });

    (ImagePicker.launchImageLibraryAsync as jest.Mock)
      .mockResolvedValue({
        canceled: false,
        assets: [{ uri: 'file:///profile.jpg' }],
      });

    const alertSpy = jest.spyOn(Alert, 'alert');

    await render(<ProfileScreen />);

    fireEvent.press(
      screen.getByLabelText('Change profile picture'),
    );

    const alertButtons = alertSpy.mock.calls[0][2] as Array<{
      text: string;
      onPress?: () => void;
    }>;

    alertButtons
      .find((button) => button.text === 'Choose from Gallery')
      ?.onPress?.();

    await waitFor(() => {
      expect(mockUpdateProfile).toHaveBeenCalledWith({
        photoUri: 'file:///profile.jpg',
      });
    });

    alertSpy.mockRestore();
  });
});