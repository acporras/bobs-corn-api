import { ResponseInterceptor, StandardResponse } from './response.interceptor';
import { of } from 'rxjs';
import { ExecutionContext, CallHandler } from '@nestjs/common';

describe('ResponseInterceptor', () => {
  let interceptor: ResponseInterceptor<any>;

  beforeEach(() => {
    interceptor = new ResponseInterceptor();
  });

  it('debería estar definido', () => {
    expect(interceptor).toBeDefined();
  });

  it('debería envolver la respuesta en un objeto StandardResponse', (done) => {
    const responseData = { message: '🌽' };
    const mockStatusCode = 200;

    const mockContext = {
      switchToHttp: () => ({
        getResponse: () => ({
          statusCode: mockStatusCode,
        }),
      }),
    } as ExecutionContext;

    const mockNext: CallHandler = {
      handle: () => of(responseData),
    };

    const result$ = interceptor.intercept(mockContext, mockNext);

    result$.subscribe({
      next: (response: StandardResponse<any>) => {
        expect(response).toEqual({
          statusCode: mockStatusCode,
          success: true,
          data: responseData,
        });
      },
      complete: () => {
        done();
      },
    });
  });

  it('debería manejar datos nulos o indefinidos con gracia', (done) => {
    const responseData = null;
    const mockStatusCode = 200;

    const mockContext = {
      switchToHttp: () => ({
        getResponse: () => ({
          statusCode: mockStatusCode,
        }),
      }),
    } as ExecutionContext;

    const mockNext: CallHandler = {
      handle: () => of(responseData),
    };

    const result$ = interceptor.intercept(mockContext, mockNext);

    result$.subscribe({
      next: (response: StandardResponse<any>) => {
        expect(response).toEqual({
          statusCode: mockStatusCode,
          success: true,
          data: null,
        });
      },
      complete: () => {
        done();
      },
    });
  });
});
