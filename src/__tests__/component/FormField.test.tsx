import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import FormField from '../../components/FormField';

describe('FormField', () => {
  it('displays the field label', async () => {
    await render(
      <FormField
        label="Email Address"
        placeholder="Enter your email"
      />,
    );

    expect(screen.getByText('Email Address')).toBeTruthy();
  });

  it('displays the placeholder', async () => {
    await render(
      <FormField
        label="Password"
        placeholder="Enter your password"
      />,
    );

    expect(screen.getByPlaceholderText('Enter your password')).toBeTruthy();
  });

  it('displays a validation error when provided', async () => {
    await render(
      <FormField
        label="Student ID"
        placeholder="Enter your ID"
        error="Student ID is required."
      />,
    );

    expect(screen.getByText('Student ID is required.')).toBeTruthy();
  });

  it('accepts and displays text input', async () => {
    await render(
      <FormField
        label="Full Name"
        placeholder="Enter your name"
      />,
    );

    fireEvent.changeText(
      screen.getByPlaceholderText('Enter your name'),
      'Dominic Ebarle',
    );

    expect(screen.getByDisplayValue('Dominic Ebarle')).toBeTruthy();
  });
});