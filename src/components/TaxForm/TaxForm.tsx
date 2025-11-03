/**
 * TaxForm Component
 * Form for inputting salary and tax year
 */

import React, { useState, FormEvent, ChangeEvent } from 'react';
import { SUPPORTED_TAX_YEARS } from '../../config/api.config';
import { validateFormData } from '../../utils/validation';
import './TaxForm.css';

interface TaxFormProps {
  onSubmit: (salary: number, taxYear: number) => void;
  isLoading: boolean;
}

interface FormErrors {
  salary?: string;
  taxYear?: string;
}

export const TaxForm: React.FC<TaxFormProps> = ({ onSubmit, isLoading }) => {
  const [salary, setSalary] = useState<string>('');
  const [taxYear, setTaxYear] = useState<string>(String(SUPPORTED_TAX_YEARS[SUPPORTED_TAX_YEARS.length - 1]));
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<{ salary: boolean; taxYear: boolean }>({
    salary: false,
    taxYear: false,
  });

  /**
   * Handle salary input change
   */
  const handleSalaryChange = (e: ChangeEvent<HTMLInputElement>): void => {
    const value = e.target.value;
    setSalary(value);

    // Clear error when user starts typing
    if (errors.salary) {
      setErrors((prev) => ({ ...prev, salary: undefined }));
    }
  };

  /**
   * Handle tax year selection change
   */
  const handleTaxYearChange = (e: ChangeEvent<HTMLSelectElement>): void => {
    const value = e.target.value;
    setTaxYear(value);

    // Clear error when user makes selection
    if (errors.taxYear) {
      setErrors((prev) => ({ ...prev, taxYear: undefined }));
    }
  };

  /**
   * Handle field blur for validation
   */
  const handleBlur = (field: 'salary' | 'taxYear'): void => {
    setTouched((prev) => ({ ...prev, [field]: true }));

    // Validate on blur
    const validation = validateFormData(
      field === 'salary' ? salary : parseFloat(salary) || 0,
      field === 'taxYear' ? taxYear : parseInt(taxYear, 10)
    );

    if (!validation.isValid) {
      setErrors(validation.errors);
    }
  };

  /**
   * Handle form submission
   */
  const handleSubmit = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();

    // Mark all fields as touched
    setTouched({ salary: true, taxYear: true });

    // Validate form
    const validation = validateFormData(salary, taxYear);

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    // Clear errors and submit
    setErrors({});
    onSubmit(parseFloat(salary), parseInt(taxYear, 10));
  };

  return (
    <form className="tax-form" onSubmit={handleSubmit} noValidate>
      <div className="tax-form__header">
        <h1 className="tax-form__title">Income Tax Calculator</h1>
        <p className="tax-form__subtitle">
          Calculate your total income tax based on marginal tax rates
        </p>
      </div>

      <div className="tax-form__fields">
        <div className="form-field">
          <label htmlFor="salary" className="form-field__label">
            Annual Income
          </label>
          <div className="form-field__input-wrapper">
            <span className="form-field__prefix">$</span>
            <input
              id="salary"
              type="number"
              className={`form-field__input ${errors.salary && touched.salary ? 'form-field__input--error' : ''}`}
              value={salary}
              onChange={handleSalaryChange}
              onBlur={() => handleBlur('salary')}
              placeholder="Enter your annual income"
              min="0"
              step="0.01"
              required
              disabled={isLoading}
              aria-invalid={!!errors.salary && touched.salary}
              aria-describedby={errors.salary && touched.salary ? 'salary-error' : undefined}
            />
          </div>
          {errors.salary && touched.salary && (
            <p id="salary-error" className="form-field__error" role="alert">
              {errors.salary}
            </p>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="taxYear" className="form-field__label">
            Tax Year
          </label>
          <select
            id="taxYear"
            className={`form-field__select ${errors.taxYear && touched.taxYear ? 'form-field__select--error' : ''}`}
            value={taxYear}
            onChange={handleTaxYearChange}
            onBlur={() => handleBlur('taxYear')}
            required
            disabled={isLoading}
            aria-invalid={!!errors.taxYear && touched.taxYear}
            aria-describedby={errors.taxYear && touched.taxYear ? 'taxYear-error' : undefined}
          >
            {SUPPORTED_TAX_YEARS.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
          {errors.taxYear && touched.taxYear && (
            <p id="taxYear-error" className="form-field__error" role="alert">
              {errors.taxYear}
            </p>
          )}
        </div>
      </div>

      <button
        type="submit"
        className="tax-form__submit"
        disabled={isLoading}
        aria-busy={isLoading}
      >
        {isLoading ? (
          <>
            <span className="button-spinner" aria-hidden="true"></span>
            Calculating...
          </>
        ) : (
          'Calculate Tax'
        )}
      </button>
    </form>
  );
};
