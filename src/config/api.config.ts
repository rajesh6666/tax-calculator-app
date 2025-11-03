/**
 * API Configuration
 * Centralizes all API-related configuration for easy maintenance
 */

export const API_CONFIG = {
  BASE_URL: 'http://localhost:5001',
  ENDPOINTS: {
    TAX_CALCULATOR_BASE: '/tax-calculator',
    TAX_YEAR: (year: number) => `/tax-calculator/tax-year/${year}`,
  },
  RETRY: {
    MAX_ATTEMPTS: 3,
    DELAY_MS: 1000,
    BACKOFF_MULTIPLIER: 2,
  },
  TIMEOUT_MS: 10000,
} as const;

export const SUPPORTED_TAX_YEARS = [2019, 2020, 2021, 2022] as const;

export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Unable to connect to the tax calculator service. Please check your connection.',
  TIMEOUT_ERROR: 'Request timed out. Please try again.',
  UNSUPPORTED_YEAR: 'The selected tax year is not supported.',
  INVALID_SALARY: 'Please enter a valid salary amount.',
  CALCULATION_ERROR: 'An error occurred while calculating taxes.',
  UNKNOWN_ERROR: 'An unexpected error occurred. Please try again.',
} as const;
