import React, { useEffect, useRef } from 'react';
import { Alert } from 'react-native';
import * as Linking from 'expo-linking';
import { NavigationContainer } from '@react-navigation/native';
import { QueryClientProvider } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import ErrorBoundary from './src/components/ErrorBoundary';
import { AuthProvider } from './src/context/AuthContext';
import RootNavigator from './src/navigation/RootNavigator';
import { queryClient } from './src/lib/queryClient';
import { navigationRef } from './src/navigation/navigationRef';
import { handleAuthDeepLink } from './src/services/authDeepLink';

export default function App() {
  const pendingUrl = useRef<string | null>(null);

  const processRecoveryLink = async (url: string) => {
    if (!url.startsWith('tutorhub://reset-password')) {
      return;
    }

    try {
      await handleAuthDeepLink(url);

      if (navigationRef.isReady()) {
        navigationRef.navigate('ResetPassword');
      } else {
        pendingUrl.current = url;
      }
    } catch (error) {
      Alert.alert(
        'Password Recovery Failed',
        error instanceof Error
          ? error.message
          : 'Unable to process the recovery link.',
      );
    }
  };

  useEffect(() => {
    const subscription = Linking.addEventListener('url', ({ url }) => {
      void processRecoveryLink(url);
    });

    Linking.getInitialURL().then((url) => {
      if (url) {
        void processRecoveryLink(url);
      }
    });

    return () => subscription.remove();
  }, []);

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <NavigationContainer
              ref={navigationRef}
              onReady={() => {
                if (pendingUrl.current) {
                  pendingUrl.current = null;
                  navigationRef.navigate('ResetPassword');
                }
              }}
            >
              <StatusBar style="dark" />
              <RootNavigator />
            </NavigationContainer>
          </AuthProvider>
        </QueryClientProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}