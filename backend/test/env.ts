import { config } from 'dotenv';

config({ path: '.env.test', override: true });

if (!process.env.DATABASE_URL?.includes('_test')) {
  throw new Error('Refusing to run tests: DATABASE_URL does not point at a *_test database');
}
