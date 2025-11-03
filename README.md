# Income Tax Calculator

A production-ready React application that calculates income tax based on marginal tax rates for years 2019-2022.

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Design Patterns](#design-patterns)
- [API Integration](#api-integration)
- [Testing](#testing)
- [Error Handling](#error-handling)
- [Logging](#logging)
- [Code Quality](#code-quality)

## Overview

This application provides a user-friendly interface for calculating income tax using marginal tax brackets. It features comprehensive error handling, retry logic for API failures, and detailed tax breakdowns by bracket.

### What are Marginal Tax Rates?

In a marginal tax rate system:
- Income is divided into brackets
- Each bracket has its own tax rate
- Only the portion of income within each bracket is taxed at that rate

**Example**: With income of $60,000 and brackets:
- $0-$50,197 at 15%
- $50,197-$100,392 at 20.5%

**Calculation**:
- First $50,197: $50,197 × 0.15 = $7,529.55
- Next $9,803: $9,803 × 0.205 = $2,009.62
- **Total tax**: $9,539.17
- **Effective rate**: 15.9%

## Features

### Core Functionality
- Calculate total income tax based on salary and tax year
- Display detailed breakdown by tax bracket
- Show effective tax rate
- Support for tax years 2019, 2020, 2021, 2022

### User Experience
- Clean, intuitive UI with form validation
- Real-time input validation with helpful error messages
- Loading states during API calls
- Responsive design for mobile and desktop
- Accessibility-compliant (ARIA attributes, keyboard navigation)

### Reliability & Performance
- Automatic retry logic with exponential backoff
- Comprehensive error handling for API failures
- Request timeout protection
- Error boundary for React component errors
- Optimized rendering with React best practices

### Developer Experience
- Full TypeScript support
- Comprehensive unit and integration tests
- Detailed logging system
- Clear code documentation
- Modular architecture for easy maintenance

## Architecture

### Design Patterns

#### 1. Service Layer Pattern
The API communication is abstracted into a service layer (`taxApi.service.ts`), providing centralized API logic, reusable methods, and easy mocking for tests.

#### 2. Custom Hooks Pattern
Business logic is encapsulated in custom hooks (`useTaxCalculator`) for separation of concerns, reusable state management, and simplified component logic.

#### 3. Container/Presentational Pattern
Components are divided into container (`App.tsx`) managing state and logic, and presentational components for pure presentation.

#### 4. Error Boundary Pattern
React error boundaries catch and handle component errors gracefully.

### Programming Paradigm

The application follows **functional programming** principles with pure functions for calculations, immutable data structures, and declarative code style.

## Tech Stack

### Core
- **React 18** - UI library
- **TypeScript** - Type safety
- **Create React App** - Build tooling

### Testing
- **Jest** - Test runner
- **React Testing Library** - Component testing
- **User Event** - User interaction testing

## Getting Started

### Prerequisites

- Node.js 14.x or higher
- npm or yarn
- Docker API running on port 5001

### API Setup

Ensure the Docker API is running:

```bash
curl http://localhost:5001/tax-calculator/
```

### Installation

1. Navigate to the project directory:
```bash
cd tax-calculator-app
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The application will open at [http://localhost:3000](http://localhost:3000)

### Available Scripts

```bash
npm start        # Run development server
npm test         # Run tests in watch mode
npm run build    # Build for production
```

## Project Structure

```
src/
├── components/           # React components
│   ├── ErrorBoundary/   # Error boundary component
│   ├── ErrorDisplay/    # Error message display
│   ├── TaxForm/         # Main form component
│   └── TaxResults/      # Results display component
├── config/              # Configuration files
│   └── api.config.ts    # API endpoints and settings
├── hooks/               # Custom React hooks
│   └── useTaxCalculator.ts
├── services/            # Service layer
│   └── taxApi.service.ts
├── types/               # TypeScript type definitions
│   └── index.ts
├── utils/               # Utility functions
│   ├── logger.ts        # Logging utility
│   ├── taxCalculator.ts # Tax calculation logic
│   └── validation.ts    # Form validation
├── __tests__/           # Test files
│   ├── components/
│   ├── services/
│   └── utils/
├── App.tsx              # Root component
└── index.tsx            # Application entry point
```

## Design Patterns

### Service Layer
```typescript
// src/services/taxApi.service.ts
// Encapsulates all API logic with retry mechanism
class TaxApiService {
  async getTaxBracketsByYear(year: number): Promise<TaxBracketsResponse>
}
```

### Custom Hooks
```typescript
// src/hooks/useTaxCalculator.ts
// Encapsulates business logic and state
export function useTaxCalculator() {
  return { isLoading, error, result, calculateTax, reset };
}
```

## API Integration

### Endpoint

```
GET http://localhost:5001/tax-calculator/tax-year/{year}
```

### Retry Logic

Implements exponential backoff with 3 attempts:
- Attempt 1: Immediate
- Attempt 2: 1000ms delay
- Attempt 3: 2000ms delay

Handles network errors, timeouts (10s), API error responses, and invalid formats.

## Testing

### Running Tests

```bash
npm test                    # Watch mode
npm test -- --coverage      # With coverage
npm test -- --watchAll=false # CI mode
```

### Test Coverage

Comprehensive tests for:
- Tax calculation logic (`taxCalculator.test.ts` in src/__tests__/utils)
- Validation utilities (`validation.test.ts` in src/__tests__/utils)
- Component rendering and interaction (`TaxForm.test.tsx` in src/__tests__/components)
- API service with retry logic
- Error scenarios

## Error Handling

### Layers
1. **Validation Layer**: Client-side validation
2. **API Layer**: Retry logic for transient failures
3. **Component Layer**: Error boundaries
4. **User Layer**: User-friendly error messages

All technical errors are translated to clear, actionable messages for users.

## Logging

Centralized logging system with levels:
- **DEBUG**: Development only
- **INFO**: General messages
- **WARN**: Warnings
- **ERROR**: Errors with stack traces

Ready for integration with Sentry, LogRocket, or DataDog.

## Code Quality

- Full TypeScript with strict mode
- Single Responsibility Principle
- DRY Principle
- Separation of Concerns
- Comprehensive JSDoc comments
- WCAG accessibility compliance

## Scalability

The architecture supports:
- Additional tax years
- Multiple jurisdictions
- Tax deductions and credits
- Year comparisons
- PDF export
- User accounts and history

## Built With

Production-ready standards, clean code practices, and comprehensive testing.

---

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).
