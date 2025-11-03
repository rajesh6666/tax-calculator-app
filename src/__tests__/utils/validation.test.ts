/**
 * Validation Utility Tests
 */

import {
  validateSalary,
  validateTaxYear,
  validateFormData,
} from '../../utils/validation';

describe('validateSalary', () => {
  test('should validate positive salary', () => {
    const result = validateSalary(50000);
    expect(result.isValid).toBe(true);
    expect(result.error).toBeUndefined();
  });

  test('should validate zero salary', () => {
    const result = validateSalary(0);
    expect(result.isValid).toBe(true);
  });

  test('should validate salary as string', () => {
    const result = validateSalary('75000');
    expect(result.isValid).toBe(true);
  });

  test('should reject negative salary', () => {
    const result = validateSalary(-1000);
    expect(result.isValid).toBe(false);
    expect(result.error).toBe('Salary cannot be negative');
  });

  test('should reject non-numeric string', () => {
    const result = validateSalary('abc');
    expect(result.isValid).toBe(false);
    expect(result.error).toBe('Please enter a valid number');
  });

  test('should reject empty string', () => {
    const result = validateSalary('');
    expect(result.isValid).toBe(false);
    expect(result.error).toBe('Please enter a valid number');
  });

  test('should reject extremely large values', () => {
    const result = validateSalary(Number.MAX_SAFE_INTEGER + 1);
    expect(result.isValid).toBe(false);
    expect(result.error).toBe('Salary value is too large');
  });
});

describe('validateTaxYear', () => {
  test('should validate supported years', () => {
    expect(validateTaxYear(2019).isValid).toBe(true);
    expect(validateTaxYear(2020).isValid).toBe(true);
    expect(validateTaxYear(2021).isValid).toBe(true);
    expect(validateTaxYear(2022).isValid).toBe(true);
  });

  test('should validate year as string', () => {
    const result = validateTaxYear('2022');
    expect(result.isValid).toBe(true);
  });

  test('should reject unsupported years', () => {
    const result2018 = validateTaxYear(2018);
    expect(result2018.isValid).toBe(false);
    expect(result2018.error).toContain('must be one of');

    const result2023 = validateTaxYear(2023);
    expect(result2023.isValid).toBe(false);
  });

  test('should reject non-numeric string', () => {
    const result = validateTaxYear('abc');
    expect(result.isValid).toBe(false);
    expect(result.error).toBe('Please enter a valid year');
  });

  test('should reject empty string', () => {
    const result = validateTaxYear('');
    expect(result.isValid).toBe(false);
    expect(result.error).toBe('Please enter a valid year');
  });
});

describe('validateFormData', () => {
  test('should validate complete valid form data', () => {
    const result = validateFormData(50000, 2022);
    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual({});
  });

  test('should return errors for invalid salary', () => {
    const result = validateFormData(-1000, 2022);
    expect(result.isValid).toBe(false);
    expect(result.errors.salary).toBeDefined();
    expect(result.errors.taxYear).toBeUndefined();
  });

  test('should return errors for invalid tax year', () => {
    const result = validateFormData(50000, 2025);
    expect(result.isValid).toBe(false);
    expect(result.errors.salary).toBeUndefined();
    expect(result.errors.taxYear).toBeDefined();
  });

  test('should return errors for both invalid fields', () => {
    const result = validateFormData(-1000, 2025);
    expect(result.isValid).toBe(false);
    expect(result.errors.salary).toBeDefined();
    expect(result.errors.taxYear).toBeDefined();
  });

  test('should handle string inputs', () => {
    const result = validateFormData('50000', '2022');
    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual({});
  });
});
