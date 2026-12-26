import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from './app.module';
import { setupCors } from './cors.setup';
import { setupSwagger, swaggerJsonPath } from './swagger.setup';
import { setupValidation } from './validation.setup';
import { REDIS_CLIENT } from './shortener/constants';

/**
 * Boots the real application graph with the same setup functions used in production, replacing only Redis, and checks
 * the behaviour each setup adds to the HTTP layer.
 */
describe('Application setup', () => {
  let app: INestApplication;
  const redis = {
    get: jest.fn().mockResolvedValue(null),
    set: jest.fn(),
    incr: jest.fn().mockResolvedValue(1),
    quit: jest.fn(),
  };

  beforeAll(async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(REDIS_CLIENT)
      .useValue(redis)
      .compile();

    app = module.createNestApplication();
    setupCors(app);
    setupValidation(app);
    setupSwagger(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('allows the local frontend origin by default', async () => {
    const response = await request(app.getHttpServer()).options('/shorten');

    expect(response.headers['access-control-allow-origin']).toBe(
      'http://localhost:5173',
    );
  });

  it('uses FRONTEND_URL as the allowed origin when it is set', () => {
    process.env.FRONTEND_URL = 'https://example.com';
    const enableCors = jest.fn();

    setupCors({ enableCors } as unknown as INestApplication);

    expect(enableCors).toHaveBeenCalledWith(
      expect.objectContaining({ origin: 'https://example.com' }),
    );
    delete process.env.FRONTEND_URL;
  });

  it('rejects properties that are not in the DTO', async () => {
    await request(app.getHttpServer())
      .post('/shorten')
      .send({ url: 'https://example.com', extra: true })
      .expect(400);
  });

  it('shortens a valid URL through the whole graph', async () => {
    const response = await request(app.getHttpServer())
      .post('/shorten')
      .send({ url: 'https://example.com' })
      .expect(201);

    expect(response.text).toHaveLength(6);
  });

  it('serves the OpenAPI document', async () => {
    const response = await request(app.getHttpServer())
      .get(swaggerJsonPath)
      .expect(200);

    expect(response.body).toMatchObject({
      info: { title: 'OckhamLink API' },
    });
  });

  it('falls back to a fixed version outside npm scripts', () => {
    const version = process.env.npm_package_version;
    delete process.env.npm_package_version;

    expect(() => setupSwagger(app)).not.toThrow();

    process.env.npm_package_version = version;
  });

  it('registers a single global validation pipe', () => {
    const useGlobalPipes = jest.fn();

    setupValidation({ useGlobalPipes } as unknown as INestApplication);

    expect(useGlobalPipes).toHaveBeenCalledWith(expect.any(ValidationPipe));
  });
});
