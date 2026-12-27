import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type StudentProfile = {
  fullName: string;
  studentId: string;
  course: string;
  email: string;
  photoUri: string | null;
};

type ProfileState = {
  profile: StudentProfile;
  updateProfile: (updates: Partial<StudentProfile>) => void;
  resetProfile: () => void;
};

const initialProfile: StudentProfile = {
  fullName: 'Student Name',
  studentId: '',
  course: 'BSIT',
  email: '',
  photoUri: null,
};

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      profile: initialProfile,

      updateProfile: (updates) =>
        set((state) => ({
          profile: {
            ...state.profile,
            ...updates,
          },
        })),

      resetProfile: () => set({ profile: initialProfile }),
    }),
    {
      name: 'tutorhub-profile-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        profile: state.profile,
      }),
    },
  ),
);