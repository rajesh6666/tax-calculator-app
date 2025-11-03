import { ErrorBoundary } from './components/ErrorBoundary';
import { TaxForm } from './components/TaxForm';
import { TaxResults } from './components/TaxResults';
import { ErrorDisplay } from './components/ErrorDisplay';
import { useTaxCalculator } from './hooks/useTaxCalculator';
import './App.css';

function App() {
  const { isLoading, error, result, calculateTax, reset } = useTaxCalculator();

  const handleFormSubmit = (salary: number, taxYear: number): void => {
    calculateTax({ salary, taxYear });
  };

  const handleReset = (): void => {
    reset();
  };

  return (
    <ErrorBoundary>
      <div className="app">
        <div className="app__container">
          {error && <ErrorDisplay error={error} onDismiss={handleReset} />}

          {!result && (
            <TaxForm onSubmit={handleFormSubmit} isLoading={isLoading} />
          )}

          {result && <TaxResults result={result} onReset={handleReset} />}

          <footer className="app__footer">
            <p className="app__footer-text">
              Tax Calculator Assessment - Built with React & TypeScript
            </p>
          </footer>
        </div>
      </div>
    </ErrorBoundary>
  );
}

export default App;
