/**
 * Form validation utilities
 */

import { SUPPORTED_TAX_YEARS } from '../config/api.config';

export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

/**
 * Validates salary input
 */
export function validateSalary(salary: string | number): ValidationResult {
  const salaryNum = typeof salary === 'string' ? parseFloat(salary) : salary;

  if (isNaN(salaryNum)) {
    return {
      isValid: false,
      error: 'Please enter a valid number',
    };
  }

  if (salaryNum < 0) {
    return {
      isValid: false,
      error: 'Salary cannot be negative',
    };
  }

  if (salaryNum > Number.MAX_SAFE_INTEGER) {
    return {
      isValid: false,
      error: 'Salary value is too large',
    };
  }

  return { isValid: true };
}

/**
 * Validates tax year input
 */
export function validateTaxYear(year: string | number): ValidationResult {
  const yearNum = typeof year === 'string' ? parseInt(year, 10) : year;

  if (isNaN(yearNum)) {
    return {
      isValid: false,
      error: 'Please enter a valid year',
    };
  }

  if (!SUPPORTED_TAX_YEARS.includes(yearNum as any)) {
    return {
      isValid: false,
      error: `Year must be one of: ${SUPPORTED_TAX_YEARS.join(', ')}`,
    };
  }

  return { isValid: true };
}

/**
 * Validates complete form data
 */
export function validateFormData(
  salary: string | number,
  taxYear: string | number
): { isValid: boolean; errors: { salary?: string; taxYear?: string } } {
  const salaryValidation = validateSalary(salary);
  const yearValidation = validateTaxYear(taxYear);

  return {
    isValid: salaryValidation.isValid && yearValidation.isValid,
    errors: {
      ...(salaryValidation.error && { salary: salaryValidation.error }),
      ...(yearValidation.error && { taxYear: yearValidation.error }),
    },
  };
}
