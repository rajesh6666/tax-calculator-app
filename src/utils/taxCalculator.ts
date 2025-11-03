/**
 * Tax Calculator Utility
 * Implements marginal tax rate calculation algorithm
 *
 * Marginal tax rate system explanation:
 * - Income is divided into brackets
 * - Each bracket is taxed at its specific rate
 * - Only the portion of income within each bracket is taxed at that rate
 *
 * Example: If someone earns $60,000 with brackets:
 *   - $0-$50,000 at 15%
 *   - $50,000-$100,000 at 20%
 *
 * Tax calculation:
 *   - First $50,000: $50,000 * 0.15 = $7,500
 *   - Next $10,000: $10,000 * 0.20 = $2,000
 *   - Total tax: $9,500
 *   - Effective rate: $9,500 / $60,000 = 15.83%
 */

import {
  TaxBracket,
  TaxBracketCalculation,
  TaxCalculationResult,
} from '../types';
import { logger } from './logger';

/**
 * Validates tax brackets structure
 */
function validateTaxBrackets(brackets: TaxBracket[]): void {
  if (!brackets || brackets.length === 0) {
    throw new Error('Tax brackets cannot be empty');
  }

  // Sort brackets by min value to ensure proper order
  brackets.sort((a, b) => a.min - b.min);

  // Validate each bracket
  for (let i = 0; i < brackets.length; i++) {
    const bracket = brackets[i];

    if (bracket.min < 0) {
      throw new Error(`Invalid bracket minimum: ${bracket.min}`);
    }

    if (bracket.rate < 0 || bracket.rate > 1) {
      throw new Error(`Invalid tax rate: ${bracket.rate}. Must be between 0 and 1`);
    }

    // Check that max is greater than min (if max exists)
    if (bracket.max !== undefined && bracket.max <= bracket.min) {
      throw new Error(
        `Bracket max (${bracket.max}) must be greater than min (${bracket.min})`
      );
    }
  }
}

/**
 * Calculates the amount of income taxable in a specific bracket
 */
function calculateTaxableIncomeInBracket(
  totalIncome: number,
  bracket: TaxBracket
): number {
  // If income is less than bracket minimum, no income is taxed in this bracket
  if (totalIncome <= bracket.min) {
    return 0;
  }

  // Calculate the upper limit for this bracket
  const upperLimit = bracket.max ?? Infinity;

  // If income exceeds the bracket, the entire bracket range is taxable
  if (totalIncome >= upperLimit) {
    return upperLimit - bracket.min;
  }

  // Otherwise, only the portion of income above the bracket minimum is taxable
  return totalIncome - bracket.min;
}

/**
 * Calculates tax for a single bracket
 */
function calculateBracketTax(
  totalIncome: number,
  bracket: TaxBracket
): TaxBracketCalculation {
  const taxableIncome = calculateTaxableIncomeInBracket(totalIncome, bracket);
  const taxAmount = taxableIncome * bracket.rate;

  return {
    bracket,
    taxableIncome,
    taxAmount,
  };
}

/**
 * Main tax calculation function
 * Calculates total tax, effective rate, and per-bracket breakdown
 *
 * @param salary - Annual gross income
 * @param taxBrackets - Array of tax brackets for the year
 * @returns Complete tax calculation result
 */
export function calculateTax(
  salary: number,
  taxBrackets: TaxBracket[]
): TaxCalculationResult {
  logger.debug('Starting tax calculation', { salary, brackets: taxBrackets.length });

  // Validate inputs
  if (salary < 0) {
    throw new Error('Salary cannot be negative');
  }

  if (salary === 0) {
    logger.debug('Salary is zero, returning zero tax');
    return {
      totalIncome: 0,
      totalTax: 0,
      effectiveRate: 0,
      bracketCalculations: [],
    };
  }

  validateTaxBrackets(taxBrackets);

  // Sort brackets by minimum value to ensure correct calculation order
  const sortedBrackets = [...taxBrackets].sort((a, b) => a.min - b.min);

  // Calculate tax for each bracket
  const bracketCalculations: TaxBracketCalculation[] = sortedBrackets.map(
    (bracket) => calculateBracketTax(salary, bracket)
  );

  // Calculate total tax
  const totalTax = bracketCalculations.reduce(
    (sum, calc) => sum + calc.taxAmount,
    0
  );

  // Calculate effective tax rate
  const effectiveRate = salary > 0 ? totalTax / salary : 0;

  logger.info('Tax calculation completed', {
    salary,
    totalTax: totalTax.toFixed(2),
    effectiveRate: (effectiveRate * 100).toFixed(2) + '%',
  });

  return {
    totalIncome: salary,
    totalTax: Math.round(totalTax * 100) / 100, // Round to 2 decimal places
    effectiveRate: Math.round(effectiveRate * 10000) / 100, // Round to 2 decimal places as percentage
    bracketCalculations: bracketCalculations.filter(
      (calc) => calc.taxableIncome > 0
    ),
  };
}

/**
 * Format currency for display
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Format percentage for display
 */
export function formatPercentage(rate: number): string {
  return `${rate.toFixed(2)}%`;
}

/**
 * Format tax bracket range for display
 */
export function formatBracketRange(bracket: TaxBracket): string {
  const min = formatCurrency(bracket.min);
  const max = bracket.max ? formatCurrency(bracket.max) : 'and above';
  return `${min} - ${max}`;
}
