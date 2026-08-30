/**
 * Standard API response wrapper — mirrors the .NET API response format.
 * When real APIs are connected, these types should match the backend DTOs exactly.
 */
export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message: string;
  errors?: string[];
}

/**
 * Standard paged result — matches the .NET PagedResult<T> DTO.
 * Used by all list endpoints that support server-side pagination.
 */
export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

/**
 * Standard request for paginated, sorted, and filtered list queries.
 * Passed to all mock and future real service methods that return PagedResult.
 */
export interface PageRequest {
  pageNumber: number;
  pageSize: number;
  search?: string;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
  [key: string]: string | number | boolean | undefined; // Allow feature-specific filters
}

/**
 * Creates a default PageRequest.
 */
export function defaultPageRequest(overrides: Partial<PageRequest> = {}): PageRequest {
  return {
    pageNumber: 1,
    pageSize: 20,
    sortDirection: 'asc',
    ...overrides,
  };
}

/**
 * Creates an empty PagedResult for loading/initial states.
 */
export function emptyPagedResult<T>(): PagedResult<T> {
  return {
    items: [],
    totalCount: 0,
    pageNumber: 1,
    pageSize: 20,
    totalPages: 0,
    hasPreviousPage: false,
    hasNextPage: false,
  };
}
