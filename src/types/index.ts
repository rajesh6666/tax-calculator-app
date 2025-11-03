/**
 * Type definitions for the Tax Calculator application
 */

/**
 * Represents a single tax bracket with minimum income threshold,
 * maximum income threshold (optional for highest bracket), and tax rate
 */
export interface TaxBracket {
  min: number;
  max?: number;
  rate: number;
}

/**
 * API response structure for tax brackets by year
 */
export interface TaxBracketsResponse {
  tax_brackets: TaxBracket[];
}

/**
 * API error structure
 */
export interface ApiError {
  code: string;
  field: string;
  message: string;
}

/**
 * API error response structure
 */
export interface ApiErrorResponse {
  errors: ApiError[];
}

/**
 * Tax calculation result for a single bracket
 */
export interface TaxBracketCalculation {
  bracket: TaxBracket;
  taxableIncome: number;
  taxAmount: number;
}

/**
 * Complete tax calculation result
 */
export interface TaxCalculationResult {
  totalIncome: number;
  totalTax: number;
  effectiveRate: number;
  bracketCalculations: TaxBracketCalculation[];
}

/**
 * Form input data
 */
export interface TaxFormData {
  salary: number;
  taxYear: number;
}

/**
 * Supported tax years
 */
export type SupportedTaxYear = 2019 | 2020 | 2021 | 2022;

/**
 * Application state for tax calculation
 */
export interface TaxCalculatorState {
  isLoading: boolean;
  error: string | null;
  result: TaxCalculationResult | null;
}
