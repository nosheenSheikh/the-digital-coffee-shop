import { db } from '../db/connection';

// Set test environment
process.env.NODE_ENV = 'test';
process.env.LOG_LEVEL = 'silent';

// Setup: Run before all tests
beforeAll(async () => {
  // Run migrations
  await db.migrate.latest();
});

// Cleanup: Run after each test
afterEach(async () => {
  // Clear all tables
  await db('order_line_items').del();
  await db('orders').del();
  await db('size_variants').del();
  await db('menu_items').del();
});

// Teardown: Run after all tests
afterAll(async () => {
  // Close database connection (leave schema intact for other test files)
  await db.destroy();
});
