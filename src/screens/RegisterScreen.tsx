import React, { useState } from 'react';
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import FormField from '../components/FormField';
import PrimaryButton from '../components/PrimaryButton';
import { useAuth } from '../context/AuthContext';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Register'>;

type FormData = {
  fullName: string;
  email: string;
  studentId: string;
  password: string;
  confirmPassword: string;
};

type FormErrors = {
  fullName?: string;
  email?: string;
  studentId?: string;
  password?: string;
  confirmPassword?: string;
};

const initialForm: FormData = {
  fullName: '',
  email: '',
  studentId: '',
  password: '',
  confirmPassword: '',
};

export default function RegisterScreen({ navigation }: Props) {
  const [form, setForm] = useState<FormData>(initialForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { signUp } = useAuth();

  const updateField = (field: keyof FormData, value: string) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [field]: undefined,
    }));
  };

  const validateForm = () => {
    const newErrors: FormErrors = {};

    if (!form.fullName.trim()) {
      newErrors.fullName = 'Full name is required.';
    }

    if (!form.email.trim()) {
      newErrors.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      newErrors.email = 'Please enter a valid email address.';
    }

    if (!form.studentId.trim()) {
      newErrors.studentId = 'Student ID is required.';
    }

    if (form.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters.';
    }

    if (!form.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password.';
    } else if (form.confirmPassword !== form.password) {
      newErrors.confirmPassword = 'Passwords do not match.';
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (isSubmitting || !validateForm()) {
      return;
    }

    Keyboard.dismiss();

    try {
      setIsSubmitting(true);

      await signUp({
        fullName: form.fullName.trim(),
        email: form.email.trim().toLowerCase(),
        studentId: form.studentId.trim(),
        course: 'BSIT',
        password: form.password,
      });

      Alert.alert(
        'Registration Successful',
        'Your TutorHub account has been created. If email confirmation is enabled, please check your inbox before signing in.',
        [
          {
            text: 'Continue',
            onPress: () => navigation.replace('Login'),
          },
        ],
      );

      setForm(initialForm);
      setErrors({});
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to create your account. Please try again.';

      Alert.alert('Registration Failed', message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <Text style={styles.logo}>TutorHub</Text>
            <Text style={styles.title}>Create Account</Text>
            <Text style={styles.subtitle}>
              Join your campus peer tutoring community.
            </Text>
          </View>

          <View style={styles.form}>
            <FormField
              label="Full Name"
              placeholder="Enter your full name"
              value={form.fullName}
              onChangeText={(value) => updateField('fullName', value)}
              autoCapitalize="words"
              returnKeyType="next"
              error={errors.fullName}
            />

            <FormField
              label="Email Address"
              placeholder="Enter your email"
              value={form.email}
              onChangeText={(value) => updateField('email', value)}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="next"
              error={errors.email}
            />

            <FormField
              label="Student ID"
              placeholder="Enter your student ID"
              value={form.studentId}
              onChangeText={(value) => updateField('studentId', value)}
              keyboardType="numeric"
              returnKeyType="next"
              error={errors.studentId}
            />

            <FormField
              label="Password"
              placeholder="Create a password"
              value={form.password}
              onChangeText={(value) => updateField('password', value)}
              secureTextEntry
              autoCapitalize="none"
              returnKeyType="next"
              error={errors.password}
            />

            <FormField
              label="Confirm Password"
              placeholder="Re-enter your password"
              value={form.confirmPassword}
              onChangeText={(value) =>
                updateField('confirmPassword', value)
              }
              secureTextEntry
              autoCapitalize="none"
              returnKeyType="done"
              onSubmitEditing={handleRegister}
              error={errors.confirmPassword}
            />

            <PrimaryButton
              title="Create Account"
              onPress={handleRegister}
              loading={isSubmitting}
              disabled={isSubmitting}
            />

            <View style={styles.loginContainer}>
              <Text style={styles.loginText}>
                Already have an account?
              </Text>

              <Pressable
                onPress={() => navigation.navigate('Login')}
                disabled={isSubmitting}
              >
                <Text style={styles.loginLink}> Login</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: '#F5F7FB',
  },
  content: {
    flexGrow: 1,
    padding: 24,
  },
  header: {
    marginBottom: 25,
  },
  logo: {
    fontSize: 18,
    fontWeight: '800',
    color: '#2563EB',
    marginBottom: 18,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#111827',
  },
  subtitle: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 8,
  },
  form: {
    marginTop: 10,
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
    marginBottom: 20,
  },
  loginText: {
    color: '#64748B',
    fontSize: 14,
  },
  loginLink: {
    color: '#2563EB',
    fontSize: 14,
    fontWeight: '700',
  },
});