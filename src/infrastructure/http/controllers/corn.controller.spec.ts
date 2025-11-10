import { Test, TestingModule } from '@nestjs/testing';
import { CornController } from './corn.controller';
import { BuyCornUseCase } from '../../../application/use-cases/buy-corn.use-case';
import { RateLimitExceededException } from '../../../domain/exceptions/rate-limit-exceeded.exception';

const mockExecuteUseCase = jest.fn();

const mockBuyCornUseCase = {
  execute: mockExecuteUseCase,
};

describe('CornController', () => {
  let controller: CornController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CornController],
      providers: [
        {
          provide: BuyCornUseCase,
          useValue: mockBuyCornUseCase,
        },
      ],
    }).compile();

    controller = module.get<CornController>(CornController);

    jest.clearAllMocks();
  });

  it('debería estar definido', () => {
    expect(controller).toBeDefined();
  });

  describe('buyCorn', () => {
    const clientIp = '127.0.0.1';
    const successResponse = { message: '🌽' };

    it('debería llamar a BuyCornUseCase y devolver un mensaje de éxito', async () => {
      mockExecuteUseCase.mockResolvedValue(successResponse);

      const result = await controller.buyCorn(clientIp);

      expect(result).toEqual(successResponse);
      expect(mockExecuteUseCase).toHaveBeenCalledWith(clientIp);
    });

    it('debería propagar las excepciones del caso de uso', async () => {
      const error = new RateLimitExceededException();
      mockExecuteUseCase.mockRejectedValue(error);

      await expect(controller.buyCorn(clientIp)).rejects.toThrow(
        RateLimitExceededException,
      );
      expect(mockExecuteUseCase).toHaveBeenCalledWith(clientIp);
    });
  });
});
