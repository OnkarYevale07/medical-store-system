/**
 * Application error types used throughout the frontend.
 * Maps to HTTP status codes from the future .NET API.
 */
export type AppErrorCode =
  | 'VALIDATION_ERROR'        // 400
  | 'UNAUTHORIZED'            // 401
  | 'FORBIDDEN'               // 403
  | 'NOT_FOUND'               // 404
  | 'CONFLICT'                // 409
  | 'UNPROCESSABLE_ENTITY'    // 422
  | 'INTERNAL_SERVER_ERROR'   // 500
  | 'NETWORK_ERROR'           // No connectivity
  | 'TIMEOUT'                 // Request timeout
  | 'UNKNOWN';

export interface AppError {
  code: AppErrorCode;
  message: string;
  details?: string[];
  field?: string; // For field-level validation errors
  timestamp: Date;
}

export interface ValidationError {
  field: string;
  message: string;
}

/**
 * Maps HTTP status codes to AppErrorCode.
 */
export function mapHttpStatusToErrorCode(status: number): AppErrorCode {
  const statusMap: Record<number, AppErrorCode> = {
    400: 'VALIDATION_ERROR',
    401: 'UNAUTHORIZED',
    403: 'FORBIDDEN',
    404: 'NOT_FOUND',
    409: 'CONFLICT',
    422: 'UNPROCESSABLE_ENTITY',
    500: 'INTERNAL_SERVER_ERROR',
  };
  return statusMap[status] ?? 'UNKNOWN';
}

/**
 * User-friendly error messages for each error code.
 */
export const ERROR_MESSAGES: Record<AppErrorCode, string> = {
  VALIDATION_ERROR: 'Please check the form and correct the errors.',
  UNAUTHORIZED: 'Your session has expired. Please log in again.',
  FORBIDDEN: 'You do not have permission to perform this action.',
  NOT_FOUND: 'The requested resource was not found.',
  CONFLICT: 'This record already exists or conflicts with existing data.',
  UNPROCESSABLE_ENTITY: 'The request could not be processed. Please check the data.',
  INTERNAL_SERVER_ERROR: 'An unexpected server error occurred. Please try again.',
  NETWORK_ERROR: 'Unable to connect to the server. Check your network connection.',
  TIMEOUT: 'The request timed out. Please try again.',
  UNKNOWN: 'An unexpected error occurred. Please try again.',
};
