import { Inject, Injectable } from '@nestjs/common';
import { ICornRepository } from '../ports/corn.repository.port';
import { RateLimitExceededException } from '../../domain/exceptions/rate-limit-exceeded.exception';

@Injectable()
export class BuyCornUseCase {
  constructor(
    @Inject(ICornRepository)
    private readonly cornRepository: ICornRepository,
  ) {}

  async execute(clientId: string): Promise<{ message: string }> {
    const isOverLimit = await this.cornRepository.isClientOverLimit(clientId);

    if (isOverLimit) {
      throw new RateLimitExceededException();
    }

    await this.cornRepository.logPurchase(clientId);

    return { message: '🌽' };
  }
}
