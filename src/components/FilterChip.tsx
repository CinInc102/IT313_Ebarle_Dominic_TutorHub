import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
} from 'react-native';

import type { Category } from '../types/tutoring';

type FilterChipProps = {
  label: Category | 'All';
  selected: boolean;
  onPress: () => void;
};

export default function FilterChip({
  label,
  selected,
  onPress,
}: FilterChipProps) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        selected && styles.selectedChip,
      ]}
    >
      <Text
        numberOfLines={1}
        style={[
          styles.label,
          selected && styles.selectedLabel,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    height: 40,
    minWidth: 65,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#E2E8F0',
    marginRight: 8,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  selectedChip: {
    backgroundColor: '#2563EB',
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
    includeFontPadding: false,
  },
  selectedLabel: {
    color: '#FFFFFF',
  },
});