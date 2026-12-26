import Redis from 'ioredis';
import { ShortenerModule } from './shortener.module';
import { REDIS_CLIENT } from './constants';

jest.mock('ioredis');

type FactoryProvider = { provide: string; useFactory: () => Redis };

/** Covers how the Redis connection is built from the environment. */
describe('ShortenerModule Redis factory', () => {
  const providers = Reflect.getMetadata(
    'providers',
    ShortenerModule,
  ) as unknown[];
  const factory = providers.find(
    (provider) => (provider as FactoryProvider).provide === REDIS_CLIENT,
  ) as FactoryProvider;

  beforeEach(() => {
    jest.clearAllMocks();
    delete process.env.REDIS_URL;
  });

  it('connects to the local instance by default', () => {
    factory.useFactory();

    expect(Redis).toHaveBeenCalledWith('redis://localhost:6379', {});
  });

  it('turns TLS on for rediss URLs', () => {
    process.env.REDIS_URL = 'rediss://cache.example.com:6380';

    factory.useFactory();

    expect(Redis).toHaveBeenCalledWith('rediss://cache.example.com:6380', {
      tls: { rejectUnauthorized: false },
    });
  });
});
