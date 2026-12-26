const create = jest.fn();

jest.mock('@nestjs/core', () => ({ NestFactory: { create } }));
jest.mock('./app.module', () => ({ AppModule: class {} }));
jest.mock('./cors.setup', () => ({ setupCors: jest.fn() }));
jest.mock('./swagger.setup', () => ({ setupSwagger: jest.fn() }));
jest.mock('./validation.setup', () => ({ setupValidation: jest.fn() }));

/** The entry point only wires things together, so these tests check the port and the address it listens on. */
describe('bootstrap', () => {
  const listen = jest.fn();

  const boot = async () => {
    create.mockResolvedValue({ listen });
    jest.isolateModules(() => {
      jest.requireActual('./main');
    });
    await new Promise(process.nextTick);
  };

  beforeEach(() => {
    jest.resetModules();
    listen.mockClear();
    delete process.env.PORT;
  });

  it('listens on port 3000 on every interface by default', async () => {
    await boot();

    expect(listen).toHaveBeenCalledWith(3000, '0.0.0.0');
  });

  it('listens on PORT when it is set', async () => {
    process.env.PORT = '8080';

    await boot();

    expect(listen).toHaveBeenCalledWith('8080', '0.0.0.0');
  });
});
