// Runs before each test file (see vitest.config.ts setupFiles).
// Provides the minimum env so config/env.ts validates without a real .env.
process.env.NODE_ENV = 'test';
process.env.MONGODB_URI ??= 'mongodb://localhost:27017/ir_insights_test';
process.env.LOG_LEVEL ??= 'error';
