/**
 * Tax Calculator Utility Tests
 */

import { calculateTax } from '../../utils/taxCalculator';
import { TaxBracket } from '../../types';

describe('calculateTax', () => {
  const mockTaxBrackets: TaxBracket[] = [
    { min: 0, max: 50197, rate: 0.15 },
    { min: 50197, max: 100392, rate: 0.205 },
    { min: 100392, max: 155625, rate: 0.26 },
    { min: 155625, max: 221708, rate: 0.29 },
    { min: 221708, rate: 0.33 },
  ];

  describe('basic calculations', () => {
    test('should calculate zero tax for zero income', () => {
      const result = calculateTax(0, mockTaxBrackets);

      expect(result.totalIncome).toBe(0);
      expect(result.totalTax).toBe(0);
      expect(result.effectiveRate).toBe(0);
      expect(result.bracketCalculations).toHaveLength(0);
    });

    test('should calculate tax for income in first bracket only', () => {
      const result = calculateTax(40000, mockTaxBrackets);

      expect(result.totalIncome).toBe(40000);
      expect(result.totalTax).toBe(6000); // 40000 * 0.15
      expect(result.effectiveRate).toBe(15);
      expect(result.bracketCalculations).toHaveLength(1);
    });

    test('should calculate tax for income spanning two brackets', () => {
      const result = calculateTax(60000, mockTaxBrackets);

      // First bracket: 50197 * 0.15 = 7529.55
      // Second bracket: (60000 - 50197) * 0.205 = 2009.615
      // Total: 9539.165
      const expectedTax = 50197 * 0.15 + (60000 - 50197) * 0.205;

      expect(result.totalIncome).toBe(60000);
      expect(result.totalTax).toBeCloseTo(expectedTax, 2);
      expect(result.bracketCalculations).toHaveLength(2);
    });

    test('should calculate tax for income in highest bracket', () => {
      const result = calculateTax(300000, mockTaxBrackets);

      // Calculate expected tax across all brackets
      const expectedTax =
        50197 * 0.15 +
        (100392 - 50197) * 0.205 +
        (155625 - 100392) * 0.26 +
        (221708 - 155625) * 0.29 +
        (300000 - 221708) * 0.33;

      expect(result.totalIncome).toBe(300000);
      expect(result.totalTax).toBeCloseTo(expectedTax, 2);
      expect(result.effectiveRate).toBeCloseTo(
        (expectedTax / 300000) * 100,
        2
      );
      expect(result.bracketCalculations).toHaveLength(5);
    });
  });

  describe('edge cases', () => {
    test('should handle income exactly at bracket boundary', () => {
      const result = calculateTax(50197, mockTaxBrackets);

      expect(result.totalIncome).toBe(50197);
      expect(result.totalTax).toBeCloseTo(50197 * 0.15, 2);
      expect(result.bracketCalculations).toHaveLength(1);
    });

    test('should handle very small income', () => {
      const result = calculateTax(0.01, mockTaxBrackets);

      expect(result.totalIncome).toBe(0.01);
      expect(result.totalTax).toBeCloseTo(0.01 * 0.15, 2);
    });

    test('should handle very large income', () => {
      const result = calculateTax(10000000, mockTaxBrackets);

      expect(result.totalIncome).toBe(10000000);
      expect(result.totalTax).toBeGreaterThan(0);
      expect(result.effectiveRate).toBeGreaterThan(0);
      expect(result.effectiveRate).toBeLessThan(33);
    });
  });

  describe('error handling', () => {
    test('should throw error for negative salary', () => {
      expect(() => calculateTax(-1000, mockTaxBrackets)).toThrow(
        'Salary cannot be negative'
      );
    });

    test('should throw error for empty brackets', () => {
      expect(() => calculateTax(50000, [])).toThrow(
        'Tax brackets cannot be empty'
      );
    });

    test('should throw error for invalid bracket rate', () => {
      const invalidBrackets: TaxBracket[] = [
        { min: 0, max: 50000, rate: 1.5 }, // Invalid rate > 1
      ];

      expect(() => calculateTax(40000, invalidBrackets)).toThrow(
        'Invalid tax rate'
      );
    });

    test('should throw error for negative bracket minimum', () => {
      const invalidBrackets: TaxBracket[] = [
        { min: -100, max: 50000, rate: 0.15 },
      ];

      expect(() => calculateTax(40000, invalidBrackets)).toThrow(
        'Invalid bracket minimum'
      );
    });
  });

  describe('effective rate calculations', () => {
    test('should calculate correct effective rate', () => {
      const result = calculateTax(100000, mockTaxBrackets);

      const expectedEffectiveRate = (result.totalTax / 100000) * 100;

      expect(result.effectiveRate).toBeCloseTo(expectedEffectiveRate, 2);
      expect(result.effectiveRate).toBeLessThan(20.5); // Should be less than highest marginal rate applied
    });

    test('effective rate should increase with income but stay below highest marginal rate', () => {
      const result1 = calculateTax(50000, mockTaxBrackets);
      const result2 = calculateTax(150000, mockTaxBrackets);
      const result3 = calculateTax(300000, mockTaxBrackets);

      expect(result2.effectiveRate).toBeGreaterThan(result1.effectiveRate);
      expect(result3.effectiveRate).toBeGreaterThan(result2.effectiveRate);
      expect(result3.effectiveRate).toBeLessThan(33); // Highest rate
    });
  });

  describe('bracket calculations', () => {
    test('should return only brackets with taxable income', () => {
      const result = calculateTax(30000, mockTaxBrackets);

      expect(result.bracketCalculations).toHaveLength(1);
      expect(result.bracketCalculations[0].bracket.min).toBe(0);
      expect(result.bracketCalculations[0].taxableIncome).toBe(30000);
    });

    test('should calculate taxable income correctly for each bracket', () => {
      const result = calculateTax(120000, mockTaxBrackets);

      // First bracket: 0 to 50197
      expect(result.bracketCalculations[0].taxableIncome).toBeCloseTo(
        50197,
        2
      );

      // Second bracket: 50197 to 100392
      expect(result.bracketCalculations[1].taxableIncome).toBeCloseTo(
        100392 - 50197,
        2
      );

      // Third bracket: 100392 to 120000
      expect(result.bracketCalculations[2].taxableIncome).toBeCloseTo(
        120000 - 100392,
        2
      );
    });
  });
});
