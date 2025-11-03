/**
 * App Component Tests
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import App from './App';

describe('App', () => {
  test('renders tax calculator form', () => {
    render(<App />);

    expect(screen.getByText(/Income Tax Calculator/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Annual Income/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Tax Year/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Calculate Tax/i })).toBeInTheDocument();
  });

  test('renders footer', () => {
    render(<App />);

    expect(screen.getByText(/Tax Calculator Assessment/i)).toBeInTheDocument();
  });
});
