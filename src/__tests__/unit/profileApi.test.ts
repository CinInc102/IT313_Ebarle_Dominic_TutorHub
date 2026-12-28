import { supabase } from '../../services/supabase';

import {
  fetchMyProfile,
  createMyProfile,
  updateMyProfile,
} from '../../services/profileApi';

jest.mock('../../services/supabase', () => ({
  supabase: {
    auth: {
      getUser: jest.fn(),
    },
    from: jest.fn(),
  },
}));

const mockGetUser = supabase.auth.getUser as jest.Mock;
const mockFrom = supabase.from as jest.Mock;

const mockProfile = {
  user_id: 'user-123',
  full_name: 'Test Student',
  student_id: '2025-0001',
  course: 'BSIT',
  email: 'student@example.com',
};

const queryBuilder = {
  select: jest.fn().mockReturnThis(),
  eq: jest.fn().mockReturnThis(),
  insert: jest.fn().mockReturnThis(),
  update: jest.fn().mockReturnThis(),
  single: jest.fn(),
};

describe('profileApi', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockGetUser.mockResolvedValue({
      data: {
        user: { id: 'user-123' },
      },
      error: null,
    });

    mockFrom.mockReturnValue(queryBuilder);

    queryBuilder.single.mockResolvedValue({
      data: mockProfile,
      error: null,
    });
  });

  it('fetches the authenticated user profile', async () => {
    const result = await fetchMyProfile();

    expect(mockFrom).toHaveBeenCalledWith('profiles');
    expect(queryBuilder.select).toHaveBeenCalledWith('*');
    expect(queryBuilder.eq).toHaveBeenCalledWith('user_id', 'user-123');
    expect(result).toEqual(mockProfile);
  });

  it('rejects profile retrieval when the user is not logged in', async () => {
    mockGetUser.mockResolvedValue({
      data: { user: null },
      error: null,
    });

    await expect(fetchMyProfile()).rejects.toThrow(
      'You must be logged in to view your profile.',
    );

    expect(mockFrom).not.toHaveBeenCalled();
  });

  it('creates a profile for the authenticated user', async () => {
    const { user_id, ...profileData } = mockProfile;

    const result = await createMyProfile(profileData);

    expect(mockFrom).toHaveBeenCalledWith('profiles');
    expect(queryBuilder.insert).toHaveBeenCalledWith({
      user_id: 'user-123',
      ...profileData,
    });
    expect(result).toEqual(mockProfile);
  });

  it('rejects profile creation when the user is not logged in', async () => {
    mockGetUser.mockResolvedValue({
      data: { user: null },
      error: null,
    });

    const { user_id, ...profileData } = mockProfile;

    await expect(createMyProfile(profileData)).rejects.toThrow(
      'You must be logged in to create a profile.',
    );

    expect(mockFrom).not.toHaveBeenCalled();
  });

  it('updates the authenticated user profile', async () => {
    const updates = {
      full_name: 'Updated Student',
      course: 'BSIT',
    };

    const result = await updateMyProfile(updates);

    expect(mockFrom).toHaveBeenCalledWith('profiles');
    expect(queryBuilder.update).toHaveBeenCalledWith(updates);
    expect(queryBuilder.eq).toHaveBeenCalledWith('user_id', 'user-123');
    expect(result).toEqual(mockProfile);
  });

  it('rejects profile updates when the user is not logged in', async () => {
    mockGetUser.mockResolvedValue({
      data: { user: null },
      error: null,
    });

    await expect(
      updateMyProfile({ full_name: 'Updated Student' }),
    ).rejects.toThrow(
      'You must be logged in to update your profile.',
    );

    expect(mockFrom).not.toHaveBeenCalled();
  });

  it('throws an error when profile retrieval fails', async () => {
    queryBuilder.single.mockResolvedValue({
      data: null,
      error: { message: 'Profile retrieval failed' },
    });

    await expect(fetchMyProfile()).rejects.toThrow(
      'Profile retrieval failed',
    );
  });

  it('throws an error when profile creation fails', async () => {
    queryBuilder.single.mockResolvedValue({
      data: null,
      error: { message: 'Profile creation failed' },
    });

    const { user_id, ...profileData } = mockProfile;

    await expect(createMyProfile(profileData)).rejects.toThrow(
      'Profile creation failed',
    );
  });

  it('throws an error when profile update fails', async () => {
    queryBuilder.single.mockResolvedValue({
      data: null,
      error: { message: 'Profile update failed' },
    });

    await expect(
      updateMyProfile({ full_name: 'Updated Student' }),
    ).rejects.toThrow('Profile update failed');
  });

  it('rejects profile retrieval when authentication lookup fails', async () => {
    mockGetUser.mockResolvedValue({
      data: { user: null },
      error: { message: 'Authentication failed' },
    });

    await expect(fetchMyProfile()).rejects.toThrow(
      'You must be logged in to view your profile.',
    );

    expect(mockFrom).not.toHaveBeenCalled();
  });
});


