/**
 * Tax Calculator API Service
 * Handles all API communication with retry logic and error handling
 */

import { API_CONFIG, ERROR_MESSAGES } from '../config/api.config';
import { TaxBracketsResponse, ApiErrorResponse } from '../types';
import { logger } from '../utils/logger';

/**
 * Custom error class for API errors
 */
export class TaxApiError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public apiErrors?: ApiErrorResponse
  ) {
    super(message);
    this.name = 'TaxApiError';
  }
}

/**
 * Sleep utility for retry delays
 */
const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Checks if the response is an error response
 */
function isErrorResponse(data: any): data is ApiErrorResponse {
  return data && Array.isArray(data.errors);
}

/**
 * Tax API Service class implementing the service layer pattern
 */
class TaxApiService {
  private baseUrl: string;

  constructor() {
    this.baseUrl = API_CONFIG.BASE_URL;
  }

  /**
   * Fetch tax brackets for a specific year with retry logic
   * Implements exponential backoff for handling random API errors
   *
   * @param year - Tax year to fetch brackets for
   * @returns Promise with tax brackets
   * @throws TaxApiError on failure after all retries
   */
  async getTaxBracketsByYear(year: number): Promise<TaxBracketsResponse> {
    const url = `${this.baseUrl}${API_CONFIG.ENDPOINTS.TAX_YEAR(year)}`;
    let lastError: Error | null = null;

    logger.info(`Fetching tax brackets for year ${year}`);

    for (let attempt = 1; attempt <= API_CONFIG.RETRY.MAX_ATTEMPTS; attempt++) {
      try {
        logger.logApiRequest('GET', url, { attempt });

        const controller = new AbortController();
        const timeoutId = setTimeout(
          () => controller.abort(),
          API_CONFIG.TIMEOUT_MS
        );

        const response = await fetch(url, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        const data = await response.json();
        logger.logApiResponse(url, response.status, data);

        // Check if response contains errors
        if (isErrorResponse(data)) {
          const errorMessage = data.errors
            .map((e) => e.message)
            .join(', ');

          logger.warn(`API returned errors on attempt ${attempt}`, {
            errors: data.errors,
          });

          // If this is not the last attempt, retry
          if (attempt < API_CONFIG.RETRY.MAX_ATTEMPTS) {
            const delay =
              API_CONFIG.RETRY.DELAY_MS *
              Math.pow(API_CONFIG.RETRY.BACKOFF_MULTIPLIER, attempt - 1);

            logger.info(`Retrying in ${delay}ms...`);
            await sleep(delay);
            continue;
          }

          throw new TaxApiError(
            errorMessage || ERROR_MESSAGES.UNKNOWN_ERROR,
            response.status,
            data
          );
        }

        // Check if response is successful
        if (!response.ok) {
          throw new TaxApiError(
            `HTTP error! status: ${response.status}`,
            response.status
          );
        }

        // Validate response structure
        if (!data.tax_brackets || !Array.isArray(data.tax_brackets)) {
          throw new TaxApiError('Invalid response format from API');
        }

        logger.info(`Successfully fetched tax brackets for year ${year}`);
        return data as TaxBracketsResponse;
      } catch (error) {
        lastError = error as Error;

        // Handle abort/timeout errors
        if (error instanceof Error && error.name === 'AbortError') {
          logger.error('Request timeout', error, { attempt });

          if (attempt < API_CONFIG.RETRY.MAX_ATTEMPTS) {
            const delay =
              API_CONFIG.RETRY.DELAY_MS *
              Math.pow(API_CONFIG.RETRY.BACKOFF_MULTIPLIER, attempt - 1);
            await sleep(delay);
            continue;
          }

          throw new TaxApiError(ERROR_MESSAGES.TIMEOUT_ERROR);
        }

        // If it's already a TaxApiError, don't retry on client errors
        if (error instanceof TaxApiError) {
          throw error;
        }

        // Log other errors and retry if attempts remain
        logger.logApiError(url, error as Error, attempt);

        if (attempt < API_CONFIG.RETRY.MAX_ATTEMPTS) {
          const delay =
            API_CONFIG.RETRY.DELAY_MS *
            Math.pow(API_CONFIG.RETRY.BACKOFF_MULTIPLIER, attempt - 1);

          logger.info(`Retrying in ${delay}ms...`);
          await sleep(delay);
        }
      }
    }

    // If all retries failed, throw the last error
    logger.error('All retry attempts exhausted', lastError!);
    throw new TaxApiError(
      ERROR_MESSAGES.NETWORK_ERROR,
      undefined,
      undefined
    );
  }

  /**
   * Validate if a year is supported
   */
  isSupportedYear(year: number): boolean {
    return year >= 2019 && year <= 2022;
  }
}

// Export singleton instance
export const taxApiService = new TaxApiService();
