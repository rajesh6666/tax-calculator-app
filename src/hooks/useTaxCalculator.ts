/**
 * Custom hook for tax calculation
 * Manages state and business logic for tax calculations
 */

import { useState, useCallback } from 'react';
import { TaxCalculatorState, TaxFormData } from '../types';
import { taxApiService, TaxApiError } from '../services/taxApi.service';
import { calculateTax } from '../utils/taxCalculator';
import { logger } from '../utils/logger';
import { ERROR_MESSAGES } from '../config/api.config';

/**
 * Hook for managing tax calculation state and operations
 */
export function useTaxCalculator() {
  const [state, setState] = useState<TaxCalculatorState>({
    isLoading: false,
    error: null,
    result: null,
  });

  /**
   * Calculate tax based on form data
   */
  const calculateTaxForSalary = useCallback(
    async (formData: TaxFormData): Promise<void> => {
      try {
        // Reset state and start loading
        setState({
          isLoading: true,
          error: null,
          result: null,
        });

        logger.info('Starting tax calculation', formData);

        // Validate year is supported
        if (!taxApiService.isSupportedYear(formData.taxYear)) {
          throw new Error(ERROR_MESSAGES.UNSUPPORTED_YEAR);
        }

        // Fetch tax brackets for the year
        const taxBracketsResponse = await taxApiService.getTaxBracketsByYear(
          formData.taxYear
        );

        // Calculate tax
        const result = calculateTax(
          formData.salary,
          taxBracketsResponse.tax_brackets
        );

        // Update state with result
        setState({
          isLoading: false,
          error: null,
          result,
        });

        logger.info('Tax calculation successful', { result });
      } catch (error) {
        let errorMessage: string = ERROR_MESSAGES.UNKNOWN_ERROR;

        if (error instanceof TaxApiError) {
          errorMessage = error.message;
        } else if (error instanceof Error) {
          errorMessage = error.message;
        }

        logger.error('Tax calculation failed', error as Error, {
          formData,
        });

        setState({
          isLoading: false,
          error: errorMessage,
          result: null,
        });
      }
    },
    []
  );

  /**
   * Reset calculator state
   */
  const reset = useCallback((): void => {
    setState({
      isLoading: false,
      error: null,
      result: null,
    });
  }, []);

  return {
    ...state,
    calculateTax: calculateTaxForSalary,
    reset,
  };
}
