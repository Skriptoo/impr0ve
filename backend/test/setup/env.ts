import { config } from 'dotenv';

config({ path: '.env.test', override: true });

const LOCAL_HOSTS = ['localhost', '127.0.0.1'];
const database = new URL(process.env.DATABASE_URL ?? '');
const redis = new URL(process.env.REDIS_URL ?? '');

if (!LOCAL_HOSTS.includes(database.hostname) || !database.pathname.endsWith('_test')) {
  throw new Error('Refusing to run tests: DATABASE_URL must point at a local *_test database');
}

if (!LOCAL_HOSTS.includes(redis.hostname) || redis.pathname !== '/1') {
  throw new Error('Refusing to run tests: REDIS_URL must point at local Redis database 1');
}
