import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from 'react-native';

type StatusViewProps = {
  type: 'loading' | 'empty' | 'error';
  message: string;
};

export default function StatusView({
  type,
  message,
}: StatusViewProps) {
  return (
    <View style={styles.container}>
      {type === 'loading' ? (
        <ActivityIndicator size="large" color="#2563EB" />
      ) : null}

      <Text
        style={[
          styles.message,
          type === 'error' && styles.error,
        ]}
      >
        {message}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  message: {
    marginTop: 12,
    fontSize: 15,
    color: '#64748B',
    textAlign: 'center',
  },
  error: {
    color: '#DC2626',
  },
});