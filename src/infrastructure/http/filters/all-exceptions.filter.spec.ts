import { AllExceptionsFilter } from './all-exceptions.filter';
import { HttpException, HttpStatus, ArgumentsHost } from '@nestjs/common';
import { RateLimitExceededException } from '../../../domain/exceptions/rate-limit-exceeded.exception';

type Expected = {
  timestamp: string;
};

interface ErrorResponse {
  statusCode: number;
  success: boolean;
  error: string | object;
  path: string;
  timestamp: any;
}

const mockJson = jest.fn<void, [ErrorResponse]>();
const mockStatus = jest.fn().mockImplementation(() => ({
  json: mockJson,
}));
const mockGetResponse = jest.fn().mockImplementation(() => ({
  status: mockStatus,
}));
const mockGetRequest = jest.fn().mockImplementation(() => ({
  url: '/test-url',
}));
const mockHttpArgumentsHost = jest.fn().mockImplementation(() => ({
  getResponse: mockGetResponse,
  getRequest: mockGetRequest,
}));

const mockArgumentsHost = {
  switchToHttp: mockHttpArgumentsHost,
} as unknown as ArgumentsHost;

describe('AllExceptionsFilter', () => {
  let filter: AllExceptionsFilter;

  beforeEach(() => {
    filter = new AllExceptionsFilter();
    jest.clearAllMocks();
  });

  it('debería estar definido', () => {
    expect(filter).toBeDefined();
  });

  it('debería manejar una HttpException estándar', () => {
    const exception = new HttpException('Forbidden', HttpStatus.FORBIDDEN);

    filter.catch(exception, mockArgumentsHost);

    expect(mockStatus).toHaveBeenCalledWith(HttpStatus.FORBIDDEN);
    expect(mockJson).toHaveBeenCalledWith({
      statusCode: HttpStatus.FORBIDDEN,
      success: false,
      error: 'Forbidden',
      path: '/test-url',
      timestamp: expect.any(String) as unknown as Expected['timestamp'],
    });
  });

  it('debería manejar la RateLimitExceededException personalizada', () => {
    const exception = new RateLimitExceededException();

    filter.catch(exception, mockArgumentsHost);

    expect(mockStatus).toHaveBeenCalledWith(HttpStatus.TOO_MANY_REQUESTS);
    expect(mockJson).toHaveBeenCalledWith({
      statusCode: HttpStatus.TOO_MANY_REQUESTS,
      success: false,
      error: 'Too Many Requests',
      path: '/test-url',
      timestamp: expect.any(String) as unknown as Expected['timestamp'],
    });
  });

  it('debería manejar un Error genérico', () => {
    const exception = new Error('A generic error occurred');

    filter.catch(exception, mockArgumentsHost);

    expect(mockStatus).toHaveBeenCalledWith(HttpStatus.INTERNAL_SERVER_ERROR);
    expect(mockJson).toHaveBeenCalledWith({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      success: false,
      error: 'A generic error occurred',
      path: '/test-url',
      timestamp: expect.any(String) as unknown as Expected['timestamp'],
    });
  });

  it('debería manejar un tipo de excepción desconocido', () => {
    const exception = 'some-string-error';

    filter.catch(exception, mockArgumentsHost);

    expect(mockStatus).toHaveBeenCalledWith(HttpStatus.INTERNAL_SERVER_ERROR);
    expect(mockJson).toHaveBeenCalledWith({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      success: false,
      error: 'Internal Server Error',
      path: '/test-url',
      timestamp: expect.any(String) as unknown as Expected['timestamp'],
    });
  });

  it('debería manejar una HttpException con un objeto de respuesta', () => {
    const exception = new HttpException(
      { message: 'Custom error object' },
      HttpStatus.BAD_REQUEST,
    );

    filter.catch(exception, mockArgumentsHost);

    expect(mockStatus).toHaveBeenCalledWith(HttpStatus.BAD_REQUEST);
    expect(mockJson).toHaveBeenCalledWith({
      statusCode: HttpStatus.BAD_REQUEST,
      success: false,
      error: 'Custom error object',
      path: '/test-url',
      timestamp: expect.any(String) as unknown as Expected['timestamp'],
    });
  });
});
