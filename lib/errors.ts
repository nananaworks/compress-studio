export type ApiErrorCode =
  | 'UNSUPPORTED_TYPE'
  | 'FILE_TOO_LARGE'
  | 'TOO_MANY_FILES'
  | 'RATE_LIMITED'
  | 'INVALID_REQUEST'
  | 'PROCESSING_FAILED'
  | 'PLAN_LIMIT';

export class ApiError extends Error {
  constructor(
    public code: ApiErrorCode,
    public status: number,
    message: string,
    public detail?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export interface ApiErrorBody {
  error: {
    code: ApiErrorCode;
    message: string;
    detail?: Record<string, unknown>;
  };
}
