import { supabase } from './supabase';

export type StudentProfileData = {
  user_id: string;
  full_name: string;
  student_id: string;
  course: string;
  email: string;
};

export async function fetchMyProfile(): Promise<StudentProfileData> {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    throw new Error('You must be logged in to view your profile.');
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', user.id)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as StudentProfileData;
}

export async function createMyProfile(
  profile: Omit<StudentProfileData, 'user_id'>,
): Promise<StudentProfileData> {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    throw new Error('You must be logged in to create a profile.');
  }

  const { data, error } = await supabase
    .from('profiles')
    .insert({
      user_id: user.id,
      ...profile,
    })
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as StudentProfileData;
}

export async function updateMyProfile(
  updates: Partial<Omit<StudentProfileData, 'user_id'>>,
): Promise<StudentProfileData> {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    throw new Error('You must be logged in to update your profile.');
  }

  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('user_id', user.id)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as StudentProfileData;
}