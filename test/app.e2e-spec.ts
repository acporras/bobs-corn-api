import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, HttpStatus } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module';
import { AllExceptionsFilter } from '../src/infrastructure/http/filters/all-exceptions.filter';
import { ResponseInterceptor } from '../src/infrastructure/http/interceptors/response.interceptor';
import Redis from 'ioredis';
import http from 'node:http';

describe('CornController (e2e)', () => {
  let app: INestApplication;
  let redisClient: Redis;
  let httpServer: http.Server;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalInterceptors(new ResponseInterceptor());
    app.useGlobalFilters(new AllExceptionsFilter());
    await app.init();
    httpServer = app.getHttpServer() as http.Server;

    redisClient = new Redis({
      host: process.env.REDIS_HOST || 'localhost',
      port: Number.parseInt(process.env.REDIS_PORT || '6379', 10),
    });
  });

  beforeEach(async () => {
    await redisClient.del('127.0.0.1');
  });

  afterAll(async () => {
    await redisClient.quit();
    await app.close();
  });

  describe('/corn/buy (POST)', () => {
    it('debería permitir la primera compra y bloquear la segunda debido al límite de tasa', async () => {
      await request(httpServer)
        .post('/corn/buy')
        .expect(HttpStatus.OK)
        .expect((res) => {
          expect(res.body).toEqual({
            statusCode: HttpStatus.OK,
            success: true,
            data: {
              message: '🌽',
            },
          });
        });

      return request(httpServer)
        .post('/corn/buy')
        .expect(HttpStatus.TOO_MANY_REQUESTS)
        .expect((res) => {
          expect(res.body).toMatchObject({
            statusCode: HttpStatus.TOO_MANY_REQUESTS,
            success: false,
            error: 'Too Many Requests',
          });
        });
    });
  });
});
