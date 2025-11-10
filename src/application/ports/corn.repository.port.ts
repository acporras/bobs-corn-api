export abstract class ICornRepository {
  abstract isClientOverLimit(clientId: string): Promise<boolean>;
  abstract logPurchase(clientId: string): Promise<void>;
}
