import React, { useState } from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Pressable,
  Image,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { useProfileStore } from '../store/useProfileStore';
import { useAuth } from '../context/AuthContext';
import { useProfile } from '../hooks/useProfile';
import type { MainTabParamList, RootStackParamList } from '../navigation/types';

type ProfileNavigationProp = BottomTabNavigationProp<MainTabParamList>;

export default function ProfileScreen() {
  const navigation = useNavigation<ProfileNavigationProp>();
  const parentNavigation =
    navigation.getParent<NativeStackNavigationProp<RootStackParamList>>();

  const profile = useProfileStore((state) => state.profile);
  const updateProfile = useProfileStore((state) => state.updateProfile);
  const resetProfile = useProfileStore((state) => state.resetProfile);

  const { user, signOut } = useAuth();
  const { data: serverProfile, isLoading, isError, error, refetch } = useProfile();

  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isChoosingPhoto, setIsChoosingPhoto] = useState(false);

  const fullName =
    serverProfile?.full_name ||
    user?.user_metadata?.full_name ||
    profile.fullName;

  const studentId =
    serverProfile?.student_id ||
    user?.user_metadata?.student_id ||
    profile.studentId;

  const course =
    serverProfile?.course ||
    user?.user_metadata?.course ||
    profile.course;

  const email =
    serverProfile?.email ||
    user?.email ||
    profile.email;

  const handleImageResult = (result: ImagePicker.ImagePickerResult) => {
    if (result.canceled || !result.assets?.length) {
      return;
    }

    updateProfile({ photoUri: result.assets[0].uri });
  };

  const handleGallery = async () => {
    try {
      setIsChoosingPhoto(true);

      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          'Photo Access Required',
          'Allow TutorHub to access your photos to select a profile picture.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Open Settings', onPress: () => Linking.openSettings() },
          ],
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      handleImageResult(result);
    } catch {
      Alert.alert('Unable to Select Photo', 'Please try again.');
    } finally {
      setIsChoosingPhoto(false);
    }
  };

  const handleCamera = async () => {
    try {
      setIsChoosingPhoto(true);

      const permission =
        await ImagePicker.requestCameraPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          'Camera Access Required',
          'Allow TutorHub to use your camera to take a profile picture.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Open Settings', onPress: () => Linking.openSettings() },
          ],
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      handleImageResult(result);
    } catch {
      Alert.alert('Unable to Take Photo', 'Please try again.');
    } finally {
      setIsChoosingPhoto(false);
    }
  };

  const choosePhoto = () => {
    Alert.alert('Profile Picture', 'Choose how you want to add your photo.', [
      { text: 'Choose from Gallery', onPress: handleGallery },
      { text: 'Take a Photo', onPress: handleCamera },
      ...(profile.photoUri
        ? [{
            text: 'Remove Photo',
            style: 'destructive' as const,
            onPress: () => updateProfile({ photoUri: null }),
          }]
        : []),
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const handleLogout = () => {
    Alert.alert(
      'Log Out',
      'Are you sure you want to log out of TutorHub?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Log Out',
          style: 'destructive',
          onPress: async () => {
            try {
              setIsLoggingOut(true);

              if (user) {
                await signOut();
              }

              resetProfile();

              parentNavigation?.reset({
                index: 0,
                routes: [{ name: 'Login' }],
              });
            } catch (logoutError) {
              const message =
                logoutError instanceof Error
                  ? logoutError.message
                  : 'Unable to log out. Please try again.';

              Alert.alert('Logout Failed', message);
            } finally {
              setIsLoggingOut(false);
            }
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>My Profile</Text>
        <Text style={styles.subtitle}>
          Manage your student profile and account settings.
        </Text>

        <View style={styles.profileCard}>
          <Pressable
            style={styles.avatarContainer}
            onPress={choosePhoto}
            disabled={isChoosingPhoto}
            accessibilityRole="button"
            accessibilityLabel="Change profile picture"
          >
            {profile.photoUri ? (
              <Image
                source={{ uri: profile.photoUri }}
                style={styles.avatarImage}
              />
            ) : (
              <View style={styles.avatar}>
                <Ionicons name="person" size={38} color="#2563EB" />
              </View>
            )}

            <View style={styles.cameraBadge}>
              <Ionicons name="camera" size={16} color="#FFFFFF" />
            </View>
          </Pressable>

          <Text style={styles.photoHint}>
            {isChoosingPhoto ? 'Opening camera...' : 'Tap photo to change'}
          </Text>

          <Text style={styles.name}>{fullName}</Text>
          <Text style={styles.course}>
            {course} - Villanueva Campus
          </Text>

          <View style={styles.statusBadge}>
            <Text style={styles.statusText}>
              {user ? 'Student Account' : 'Guest Account'}
            </Text>
          </View>
        </View>

        {user && isLoading ? (
          <View style={styles.notice}>
            <Text style={styles.noticeText}>Loading your profile...</Text>
          </View>
        ) : null}

        {user && isError ? (
          <View style={styles.errorNotice}>
            <Text style={styles.errorText}>
              {error instanceof Error
                ? error.message
                : 'Unable to load your profile.'}
            </Text>

            <Pressable onPress={() => refetch()}>
              <Text style={styles.retryText}>Try Again</Text>
            </Pressable>
          </View>
        ) : null}

        <Text style={styles.sectionTitle}>Account Information</Text>

        <View style={styles.infoCard}>
          <InfoRow icon="person-outline" label="Full Name" value={fullName} />
          <InfoRow
            icon="card-outline"
            label="Student ID"
            value={studentId || 'Not provided'}
          />
          <InfoRow icon="school-outline" label="Course" value={course} />
          <InfoRow
            icon="mail-outline"
            label="Email"
            value={email || 'Not provided'}
            last
          />
        </View>

        <Text style={styles.sectionTitle}>Account Settings</Text>

        <View style={styles.infoCard}>
          <SettingRow icon="notifications-outline" label="Notifications" />
          <SettingRow
            icon="shield-checkmark-outline"
            label="Privacy and Security"
            last
          />
        </View>

        <Pressable
          style={[
            styles.logoutButton,
            isLoggingOut && styles.disabledButton,
          ]}
          onPress={handleLogout}
          disabled={isLoggingOut}
        >
          <Ionicons name="log-out-outline" size={20} color="#DC2626" />
          <Text style={styles.logoutText}>
            {isLoggingOut ? 'Logging Out...' : 'Log Out'}
          </Text>
        </Pressable>

        <Text style={styles.version}>TutorHub v1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

type RowProps = {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value?: string;
  last?: boolean;
};

function InfoRow({ icon, label, value, last }: RowProps) {
  return (
    <View style={[styles.row, !last && styles.rowBorder]}>
      <Ionicons name={icon} size={21} color="#64748B" />
      <View style={styles.rowText}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowValue}>{value}</Text>
      </View>
    </View>
  );
}

function SettingRow({ icon, label, last }: RowProps) {
  return (
    <Pressable style={[styles.row, !last && styles.rowBorder]}>
      <Ionicons name={icon} size={21} color="#64748B" />
      <Text style={styles.settingLabel}>{label}</Text>
      <Ionicons name="chevron-forward" size={19} color="#94A3B8" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FB',
  },
  content: {
    padding: 20,
    paddingBottom: 35,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#111827',
  },
  subtitle: {
    marginTop: 8,
    fontSize: 14,
    color: '#64748B',
    lineHeight: 21,
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginTop: 24,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 5,
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: 90,
    height: 90,
    borderRadius: 45,
  },
  cameraBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#2563EB',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoHint: {
    fontSize: 12,
    color: '#2563EB',
    marginBottom: 12,
  },
  name: {
    fontSize: 20,
    fontWeight: '800',
    color: '#111827',
  },
  course: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 5,
  },
  statusBadge: {
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 12,
  },
  statusText: {
    color: '#1D4ED8',
    fontSize: 12,
    fontWeight: '700',
  },
  notice: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#DBEAFE',
    borderRadius: 10,
  },
  noticeText: {
    color: '#1D4ED8',
    fontSize: 13,
    textAlign: 'center',
  },
  errorNotice: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#FEE2E2',
    borderRadius: 10,
  },
  errorText: {
    color: '#B91C1C',
    fontSize: 13,
    textAlign: 'center',
  },
  retryText: {
    color: '#1D4ED8',
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
    marginTop: 25,
    marginBottom: 12,
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  row: {
    minHeight: 65,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  rowText: {
    flex: 1,
    marginLeft: 12,
  },
  rowLabel: {
    fontSize: 12,
    color: '#94A3B8',
  },
  rowValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
    marginTop: 3,
  },
  settingLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
    marginLeft: 12,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEE2E2',
    borderRadius: 12,
    padding: 15,
    marginTop: 28,
  },
  disabledButton: {
    opacity: 0.6,
  },
  logoutText: {
    color: '#DC2626',
    fontSize: 15,
    fontWeight: '700',
    marginLeft: 8,
  },
  version: {
    textAlign: 'center',
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 22,
  },
});