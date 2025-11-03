/**
 * TaxForm Component Tests
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TaxForm } from '../../components/TaxForm/TaxForm';

describe('TaxForm', () => {
  const mockOnSubmit = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('rendering', () => {
    test('should render form with all elements', () => {
      render(<TaxForm onSubmit={mockOnSubmit} isLoading={false} />);

      expect(screen.getByText('Income Tax Calculator')).toBeInTheDocument();
      expect(screen.getByLabelText(/Annual Income/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/Tax Year/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Calculate Tax/i })).toBeInTheDocument();
    });

    test('should render all supported tax years', () => {
      render(<TaxForm onSubmit={mockOnSubmit} isLoading={false} />);

      const select = screen.getByLabelText(/Tax Year/i) as HTMLSelectElement;
      const options = Array.from(select.options).map(opt => opt.value);

      expect(options).toContain('2019');
      expect(options).toContain('2020');
      expect(options).toContain('2021');
      expect(options).toContain('2022');
    });
  });

  describe('form interaction', () => {
    test('should update salary input value', async () => {
      render(<TaxForm onSubmit={mockOnSubmit} isLoading={false} />);

      const salaryInput = screen.getByLabelText(/Annual Income/i) as HTMLInputElement;
      await userEvent.type(salaryInput, '50000');

      expect(salaryInput.value).toBe('50000');
    });

    test('should update tax year selection', async () => {
      render(<TaxForm onSubmit={mockOnSubmit} isLoading={false} />);

      const yearSelect = screen.getByLabelText(/Tax Year/i) as HTMLSelectElement;
      await userEvent.selectOptions(yearSelect, '2020');

      expect(yearSelect.value).toBe('2020');
    });

    test('should call onSubmit with correct values on form submission', async () => {
      render(<TaxForm onSubmit={mockOnSubmit} isLoading={false} />);

      const salaryInput = screen.getByLabelText(/Annual Income/i);
      const yearSelect = screen.getByLabelText(/Tax Year/i);
      const submitButton = screen.getByRole('button', { name: /Calculate Tax/i });

      await userEvent.type(salaryInput, '75000');
      await userEvent.selectOptions(yearSelect, '2021');
      await userEvent.click(submitButton);

      expect(mockOnSubmit).toHaveBeenCalledWith(75000, 2021);
    });
  });

  describe('validation', () => {
    test('should show error for negative salary', async () => {
      render(<TaxForm onSubmit={mockOnSubmit} isLoading={false} />);

      const salaryInput = screen.getByLabelText(/Annual Income/i);
      const submitButton = screen.getByRole('button', { name: /Calculate Tax/i });

      await userEvent.type(salaryInput, '-1000');
      await userEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/cannot be negative/i)).toBeInTheDocument();
      });

      expect(mockOnSubmit).not.toHaveBeenCalled();
    });

    test('should show error for invalid salary input', async () => {
      render(<TaxForm onSubmit={mockOnSubmit} isLoading={false} />);

      const salaryInput = screen.getByLabelText(/Annual Income/i);
      const submitButton = screen.getByRole('button', { name: /Calculate Tax/i });

      // Type and then clear to trigger validation
      await userEvent.type(salaryInput, 'abc');
      fireEvent.blur(salaryInput);
      await userEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/valid number/i)).toBeInTheDocument();
      });

      expect(mockOnSubmit).not.toHaveBeenCalled();
    });

    test('should clear errors when user starts typing valid input', async () => {
      render(<TaxForm onSubmit={mockOnSubmit} isLoading={false} />);

      const salaryInput = screen.getByLabelText(/Annual Income/i);
      const submitButton = screen.getByRole('button', { name: /Calculate Tax/i });

      // First, trigger error
      await userEvent.type(salaryInput, '-1000');
      await userEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText(/cannot be negative/i)).toBeInTheDocument();
      });

      // Then fix it
      await userEvent.clear(salaryInput);
      await userEvent.type(salaryInput, '50000');

      await waitFor(() => {
        expect(screen.queryByText(/cannot be negative/i)).not.toBeInTheDocument();
      });
    });
  });

  describe('loading state', () => {
    test('should disable form inputs when loading', () => {
      render(<TaxForm onSubmit={mockOnSubmit} isLoading={true} />);

      const salaryInput = screen.getByLabelText(/Annual Income/i);
      const yearSelect = screen.getByLabelText(/Tax Year/i);
      const submitButton = screen.getByRole('button');

      expect(salaryInput).toBeDisabled();
      expect(yearSelect).toBeDisabled();
      expect(submitButton).toBeDisabled();
    });

    test('should show loading text on submit button', () => {
      render(<TaxForm onSubmit={mockOnSubmit} isLoading={true} />);

      expect(screen.getByText(/Calculating/i)).toBeInTheDocument();
    });

    test('should show normal text when not loading', () => {
      render(<TaxForm onSubmit={mockOnSubmit} isLoading={false} />);

      expect(screen.getByText(/Calculate Tax/i)).toBeInTheDocument();
    });
  });

  describe('accessibility', () => {
    test('should have proper ARIA attributes for error state', async () => {
      render(<TaxForm onSubmit={mockOnSubmit} isLoading={false} />);

      const salaryInput = screen.getByLabelText(/Annual Income/i);
      const submitButton = screen.getByRole('button', { name: /Calculate Tax/i });

      await userEvent.type(salaryInput, '-1000');
      await userEvent.click(submitButton);

      await waitFor(() => {
        expect(salaryInput).toHaveAttribute('aria-invalid', 'true');
        expect(salaryInput).toHaveAttribute('aria-describedby', 'salary-error');
      });
    });

    test('should have proper labels for form fields', () => {
      render(<TaxForm onSubmit={mockOnSubmit} isLoading={false} />);

      const salaryInput = screen.getByLabelText(/Annual Income/i);
      const yearSelect = screen.getByLabelText(/Tax Year/i);

      expect(salaryInput).toHaveAttribute('id', 'salary');
      expect(yearSelect).toHaveAttribute('id', 'taxYear');
    });
  });
});
