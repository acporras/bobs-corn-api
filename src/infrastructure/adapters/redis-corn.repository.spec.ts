import { Test, TestingModule } from '@nestjs/testing';
import { RedisCornRepository } from './redis-corn.repository';
import { REDIS_CLIENT } from '../config/redis.constants';
import { ConfigService } from '@nestjs/config';

const mockZremrangebyscore = jest.fn();
const mockZcard = jest.fn();
const mockZadd = jest.fn();
const mockExpire = jest.fn();

const mockRedisClient = {
  zremrangebyscore: mockZremrangebyscore,
  zcard: mockZcard,
  zadd: mockZadd,
  expire: mockExpire,
};

const mockConfigService = {
  get: jest.fn((key: string) => {
    if (key === 'redis.rateLimitWindowMs') {
      return 60 * 1000;
    }
    if (key === 'redis.maxRequests') {
      return 1;
    }
    return null;
  }),
};

describe('RedisCornRepository', () => {
  let repository: RedisCornRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RedisCornRepository,
        {
          provide: REDIS_CLIENT,
          useValue: mockRedisClient,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    repository = module.get<RedisCornRepository>(RedisCornRepository);

    jest.clearAllMocks();
  });

  it('debería estar definido', () => {
    expect(repository).toBeDefined();
  });

  describe('isClientOverLimit', () => {
    const clientId = 'test-client-id';

    it('debería devolver falso cuando el recuento de solicitudes está por debajo del límite', async () => {
      mockZcard.mockResolvedValue(0);

      const isOverLimit = await repository.isClientOverLimit(clientId);

      expect(isOverLimit).toBe(false);
      expect(mockZremrangebyscore).toHaveBeenCalledWith(
        clientId,
        0,
        expect.any(Number),
      );
      expect(mockZcard).toHaveBeenCalledWith(clientId);
    });

    it('debería devolver verdadero cuando el recuento de solicitudes está en el límite', async () => {
      mockZcard.mockResolvedValue(1);

      const isOverLimit = await repository.isClientOverLimit(clientId);

      expect(isOverLimit).toBe(true);
      expect(mockZremrangebyscore).toHaveBeenCalledWith(
        clientId,
        0,
        expect.any(Number),
      );
      expect(mockZcard).toHaveBeenCalledWith(clientId);
    });

    it('debería devolver verdadero cuando el recuento de solicitudes excede el límite', async () => {
      mockZcard.mockResolvedValue(2);

      const isOverLimit = await repository.isClientOverLimit(clientId);

      expect(isOverLimit).toBe(true);
      expect(mockZremrangebyscore).toHaveBeenCalledWith(
        clientId,
        0,
        expect.any(Number),
      );
      expect(mockZcard).toHaveBeenCalledWith(clientId);
    });
  });

  describe('logPurchase', () => {
    const clientId = 'test-client-id';

    it('debería llamar a zadd y expire con los parámetros correctos', async () => {
      await repository.logPurchase(clientId);

      expect(mockZadd).toHaveBeenCalledWith(
        clientId,
        expect.any(Number),
        expect.any(Number),
      );
      expect(mockExpire).toHaveBeenCalledWith(clientId, 60);
    });
  });
});
