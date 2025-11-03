/**
 * ErrorDisplay Component
 * Displays API and validation errors to users
 */

import React from 'react';
import './ErrorDisplay.css';

interface ErrorDisplayProps {
  error: string;
  onDismiss?: () => void;
}

export const ErrorDisplay: React.FC<ErrorDisplayProps> = ({
  error,
  onDismiss,
}) => {
  return (
    <div className="error-display" role="alert">
      <div className="error-display__content">
        <div className="error-display__icon">❌</div>
        <div className="error-display__message">
          <h3 className="error-display__title">Error</h3>
          <p className="error-display__text">{error}</p>
        </div>
        {onDismiss && (
          <button
            className="error-display__close"
            onClick={onDismiss}
            aria-label="Dismiss error"
          >
            ×
          </button>
        )}
      </div>
    </div>
  );
};
