import { execSync } from 'node:child_process';
import './env';

export default (): void => {
  execSync('npx prisma migrate deploy', { stdio: 'inherit', env: process.env });
};
