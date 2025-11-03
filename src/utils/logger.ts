/**
 * Logger utility for centralized logging
 * In production, this could be integrated with services like Sentry, LogRocket, etc.
 */

export enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
}

interface LogContext {
  [key: string]: any;
}

class Logger {
  private isDevelopment = process.env.NODE_ENV === 'development';

  /**
   * Log debug messages (only in development)
   */
  debug(message: string, context?: LogContext): void {
    if (this.isDevelopment) {
      console.debug(`[${LogLevel.DEBUG}] ${message}`, context || '');
    }
  }

  /**
   * Log informational messages
   */
  info(message: string, context?: LogContext): void {
    console.info(`[${LogLevel.INFO}] ${message}`, context || '');
  }

  /**
   * Log warning messages
   */
  warn(message: string, context?: LogContext): void {
    console.warn(`[${LogLevel.WARN}] ${message}`, context || '');
  }

  /**
   * Log error messages and send to error tracking service
   */
  error(message: string, error?: Error, context?: LogContext): void {
    console.error(`[${LogLevel.ERROR}] ${message}`, {
      error: error?.message,
      stack: error?.stack,
      ...context,
    });

    // In production, integrate with error tracking service
    // Example: Sentry.captureException(error, { extra: context });
  }

  /**
   * Log API requests
   */
  logApiRequest(method: string, url: string, params?: any): void {
    this.debug(`API Request: ${method} ${url}`, { params });
  }

  /**
   * Log API responses
   */
  logApiResponse(url: string, status: number, data?: any): void {
    this.debug(`API Response: ${url}`, { status, data });
  }

  /**
   * Log API errors
   */
  logApiError(url: string, error: Error, attempt?: number): void {
    this.error(`API Error: ${url}`, error, { attempt });
  }
}

export const logger = new Logger();
