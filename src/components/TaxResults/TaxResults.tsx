/**
 * TaxResults Component
 * Displays tax calculation results including breakdown by bracket
 */

import React from 'react';
import { TaxCalculationResult } from '../../types';
import {
  formatCurrency,
  formatPercentage,
  formatBracketRange,
} from '../../utils/taxCalculator';
import './TaxResults.css';

interface TaxResultsProps {
  result: TaxCalculationResult;
  onReset: () => void;
}

export const TaxResults: React.FC<TaxResultsProps> = ({ result, onReset }) => {
  const takeHomeAmount = result.totalIncome - result.totalTax;

  return (
    <div className="tax-results">
      <div className="tax-results__header">
        <h2 className="tax-results__title">Tax Calculation Results</h2>
        <button
          className="tax-results__reset"
          onClick={onReset}
          aria-label="Calculate again"
        >
          Calculate Again
        </button>
      </div>

      {/* Summary Section */}
      <div className="tax-results__summary">
        <div className="summary-card summary-card--primary">
          <div className="summary-card__label">Total Income Tax</div>
          <div className="summary-card__value">
            {formatCurrency(result.totalTax)}
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-card__label">Gross Income</div>
          <div className="summary-card__value">
            {formatCurrency(result.totalIncome)}
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-card__label">Take-Home Amount</div>
          <div className="summary-card__value summary-card__value--positive">
            {formatCurrency(takeHomeAmount)}
          </div>
        </div>

        <div className="summary-card summary-card--accent">
          <div className="summary-card__label">Effective Tax Rate</div>
          <div className="summary-card__value">
            {formatPercentage(result.effectiveRate)}
          </div>
        </div>
      </div>

      {/* Bracket Breakdown Section */}
      <div className="tax-results__breakdown">
        <h3 className="breakdown__title">Tax Breakdown by Bracket</h3>
        <p className="breakdown__description">
          Your income is taxed at different rates based on marginal tax brackets.
          Only the income within each bracket is taxed at that bracket's rate.
        </p>

        <div className="breakdown__table-wrapper">
          <table className="breakdown__table">
            <thead>
              <tr>
                <th>Income Range</th>
                <th>Tax Rate</th>
                <th>Taxable Income</th>
                <th>Tax Amount</th>
              </tr>
            </thead>
            <tbody>
              {result.bracketCalculations.map((calc, index) => (
                <tr key={index} className="breakdown__row">
                  <td className="breakdown__cell">
                    {formatBracketRange(calc.bracket)}
                  </td>
                  <td className="breakdown__cell breakdown__cell--rate">
                    {formatPercentage(calc.bracket.rate * 100)}
                  </td>
                  <td className="breakdown__cell">
                    {formatCurrency(calc.taxableIncome)}
                  </td>
                  <td className="breakdown__cell breakdown__cell--amount">
                    {formatCurrency(calc.taxAmount)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="breakdown__total">
                <td colSpan={3} className="breakdown__total-label">
                  Total Tax
                </td>
                <td className="breakdown__total-amount">
                  {formatCurrency(result.totalTax)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Info Section */}
      <div className="tax-results__info">
        <div className="info-box">
          <h4 className="info-box__title">Understanding Your Tax Calculation</h4>
          <p className="info-box__text">
            Your effective tax rate ({formatPercentage(result.effectiveRate)}) is
            lower than your highest marginal rate because not all of your income
            is taxed at the highest rate. Each portion of your income is taxed
            at its corresponding bracket rate.
          </p>
        </div>
      </div>
    </div>
  );
};
