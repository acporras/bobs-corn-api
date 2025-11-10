import { registerAs } from '@nestjs/config';

export default registerAs('redis', () => ({
  host: process.env.REDIS_HOST || 'localhost',
  port: Number.parseInt(process.env.REDIS_PORT || '6379', 10),
  rateLimitWindowMs: Number.parseInt(
    process.env.RATE_LIMIT_WINDOW_MS || (60 * 1000).toString(),
    10,
  ),
  maxRequests: Number.parseInt(process.env.MAX_REQUESTS || '1', 10),
}));
