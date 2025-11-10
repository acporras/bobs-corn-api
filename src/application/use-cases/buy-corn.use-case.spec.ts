import { Test, TestingModule } from '@nestjs/testing';
import { BuyCornUseCase } from './buy-corn.use-case';
import { ICornRepository } from '../ports/corn.repository.port';
import { RateLimitExceededException } from '../../domain/exceptions/rate-limit-exceeded.exception';

const mockIsClientOverLimit = jest.fn();
const mockLogPurchase = jest.fn();

const mockCornRepository = {
  isClientOverLimit: mockIsClientOverLimit,
  logPurchase: mockLogPurchase,
};

describe('BuyCornUseCase', () => {
  let useCase: BuyCornUseCase;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BuyCornUseCase,
        {
          provide: ICornRepository,
          useValue: mockCornRepository,
        },
      ],
    }).compile();

    useCase = module.get<BuyCornUseCase>(BuyCornUseCase);

    jest.clearAllMocks();
  });

  it('debería estar definido', () => {
    expect(useCase).toBeDefined();
  });

  describe('execute', () => {
    const clientId = 'test-client-id';

    it('debería devolver un mensaje de maíz y registrar la compra cuando el cliente no excede el límite', async () => {
      mockIsClientOverLimit.mockResolvedValue(false);

      const result = await useCase.execute(clientId);

      expect(result).toEqual({ message: '🌽' });
      expect(mockIsClientOverLimit).toHaveBeenCalledWith(clientId);
      expect(mockLogPurchase).toHaveBeenCalledWith(clientId);
    });

    it('debería lanzar RateLimitExceededException cuando el cliente excede el límite', async () => {
      mockIsClientOverLimit.mockResolvedValue(true);

      await expect(useCase.execute(clientId)).rejects.toThrow(
        RateLimitExceededException,
      );
      expect(mockIsClientOverLimit).toHaveBeenCalledWith(clientId);
      expect(mockLogPurchase).not.toHaveBeenCalled();
    });
  });
});
