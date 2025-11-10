import { Inject, Injectable } from '@nestjs/common';
import { Redis } from 'ioredis';
import { ICornRepository } from '../../application/ports/corn.repository.port';
import { REDIS_CLIENT } from '../config/redis.constants';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class RedisCornRepository implements ICornRepository {
  private readonly RATE_LIMIT_WINDOW_MS: number;
  private readonly MAX_REQUESTS: number;

  constructor(
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
    private readonly configService: ConfigService,
  ) {
    this.RATE_LIMIT_WINDOW_MS = this.configService.get<number>(
      'redis.rateLimitWindowMs',
    )!;
    this.MAX_REQUESTS = this.configService.get<number>('redis.maxRequests')!;
  }

  async isClientOverLimit(clientId: string): Promise<boolean> {
    const now = Date.now();
    const windowStart = now - this.RATE_LIMIT_WINDOW_MS;

    await this.redis.zremrangebyscore(clientId, 0, windowStart);
    const requestCount = await this.redis.zcard(clientId);

    return requestCount >= this.MAX_REQUESTS;
  }

  async logPurchase(clientId: string): Promise<void> {
    const now = Date.now();

    await this.redis.zadd(clientId, now, now);
    await this.redis.expire(clientId, this.RATE_LIMIT_WINDOW_MS / 1000);
  }
}
