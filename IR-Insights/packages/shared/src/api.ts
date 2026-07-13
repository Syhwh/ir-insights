/** Standard API response envelope used by every endpoint. */
export interface ApiSuccess<T> {
  ok: true;
  data: T;
}

export interface ApiErrorBody {
  ok: false;
  error: {
    /** Stable, machine-readable error code (e.g. "NOT_FOUND", "VALIDATION_ERROR"). */
    code: string;
    /** Human-readable message. Never leaks stack traces to clients. */
    message: string;
    /** Optional per-field validation issues. */
    details?: Record<string, string[]>;
  };
  /** Correlation id echoed from the request for support/debugging. */
  requestId?: string;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiErrorBody;
