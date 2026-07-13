/**
 * @ir-insights/shared
 *
 * Contracts shared between the API and the web client: API response
 * envelopes and system/health DTOs. Domain models (Organization, User,
 * Investor, Position, ...) live here too once implemented — keep this
 * package free of runtime dependencies and business logic.
 */
export * from './api';
export * from './health';
