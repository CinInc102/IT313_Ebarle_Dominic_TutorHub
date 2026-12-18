import { create } from 'zustand';

export type StudentProfile = {
  fullName: string;
  studentId: string;
  course: string;
  email: string;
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
};

export const useProfileStore = create<ProfileState>((set) => ({
  profile: initialProfile,

  updateProfile: (updates) =>
    set((state) => ({
      profile: {
        ...state.profile,
        ...updates,
      },
    })),

  resetProfile: () => set({ profile: initialProfile }),
}));