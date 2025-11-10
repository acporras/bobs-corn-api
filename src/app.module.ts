import { Module, OnModuleDestroy, Inject } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';

import redisConfig from './infrastructure/config/redis.config';
import { BuyCornUseCase } from './application/use-cases/buy-corn.use-case';
import { ICornRepository } from './application/ports/corn.repository.port';
import { RedisCornRepository } from './infrastructure/adapters/redis-corn.repository';
import Redis from 'ioredis';
import { CornController } from './infrastructure/http/controllers/corn.controller';
import { REDIS_CLIENT } from './infrastructure/config/redis.constants';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [redisConfig],
    }),
  ],
  controllers: [CornController],
  providers: [
    BuyCornUseCase,
    {
      provide: ICornRepository,
      useClass: RedisCornRepository,
    },
    {
      provide: REDIS_CLIENT,
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const host = configService.get<string>('redis.host');
        const port = configService.get<number>('redis.port');
        return new Redis({ host, port });
      },
    },
  ],
})
export class AppModule implements OnModuleDestroy {
  constructor(@Inject(REDIS_CLIENT) private readonly redisClient: Redis) {}

  async onModuleDestroy() {
    await this.redisClient.quit();
  }
}
