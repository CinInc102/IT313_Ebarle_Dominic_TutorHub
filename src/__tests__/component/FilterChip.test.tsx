import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import FilterChip from '../../components/FilterChip';

describe('FilterChip', () => {
  it('displays the category label', async () => {
    await render(
      <FilterChip
        label="Programming"
        selected={false}
        onPress={() => {}}
      />,
    );

    expect(screen.getByText('Programming')).toBeTruthy();
  });

  it('calls onPress when tapped', async () => {
    const mockOnPress = jest.fn();

    await render(
      <FilterChip
        label="Math"
        selected={false}
        onPress={mockOnPress}
      />,
    );

    fireEvent.press(screen.getByText('Math'));

    expect(mockOnPress).toHaveBeenCalledTimes(1);
  });

  it('displays the All label when selected', async () => {
    await render(
      <FilterChip
        label="All"
        selected={true}
        onPress={() => {}}
      />,
    );

    expect(screen.getByText('All')).toBeTruthy();
  });
});