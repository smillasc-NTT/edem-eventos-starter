const request = require('supertest');
const { buildApp, validEvent } = require('./helpers');

describe('GET /health', () => {
  it('responde ok', async () => {
    const { app } = buildApp();
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });
});

describe('POST /events', () => {
  it('crea un evento válido y devuelve 201 con Location', async () => {
    const { app } = buildApp();
    const res = await request(app).post('/events').send(validEvent());

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: expect.any(String),
      title: 'Taller de testing',
      date: '2026-07-01T16:00:00.000Z',
      capacity: 10,
    });
    expect(res.headers.location).toBe(`/events/${res.body.id}`);
  });

  it('recorta espacios del título', async () => {
    const { app } = buildApp();
    const res = await request(app).post('/events').send(validEvent({ title: '  Docker  ' }));
    expect(res.body.title).toBe('Docker');
  });

  it.each([
    ['sin título', { title: '' }, 'title'],
    ['título demasiado largo', { title: 'x'.repeat(101) }, 'title'],
    ['fecha no válida', { date: 'mañana' }, 'date'],
    ['fecha en el pasado', { date: '2026-05-31T10:00:00.000Z' }, 'date'],
    ['capacidad cero', { capacity: 0 }, 'capacity'],
    ['capacidad decimal', { capacity: 2.5 }, 'capacity'],
    ['capacidad como string', { capacity: '10' }, 'capacity'],
  ])('rechaza con 400 un evento %s', async (_caso, override, field) => {
    const { app } = buildApp();
    const res = await request(app).post('/events').send(validEvent(override));

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details).toEqual(
      expect.arrayContaining([expect.objectContaining({ field })]),
    );
  });

  it('rechaza con 400 un JSON mal formado', async () => {
    const { app } = buildApp();
    const res = await request(app)
      .post('/events')
      .set('Content-Type', 'application/json')
      .send('{"title":');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_JSON');
  });
});

describe('GET /events', () => {
  it('lista los eventos ordenados por fecha', async () => {
    const { app } = buildApp();
    await request(app).post('/events').send(validEvent({ title: 'B', date: '2026-08-01T10:00:00.000Z' }));
    await request(app).post('/events').send(validEvent({ title: 'A', date: '2026-07-01T10:00:00.000Z' }));

    const res = await request(app).get('/events');
    expect(res.status).toBe(200);
    expect(res.body.map((e) => e.title)).toEqual(['A', 'B']);
  });
});

describe('GET /events/:id', () => {
  it('devuelve el evento si existe', async () => {
    const { app } = buildApp();
    const created = await request(app).post('/events').send(validEvent());
    const res = await request(app).get(`/events/${created.body.id}`);
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(created.body.id);
  });

  it('devuelve 404 con el formato de error estándar si no existe', async () => {
    const { app } = buildApp();
    const res = await request(app).get('/events/no-existe');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      error: { code: 'NOT_FOUND', message: expect.any(String) },
    });
  });
});

describe('Rutas desconocidas', () => {
  it('devuelven 404 en formato estándar', async () => {
    const { app } = buildApp();
    const res = await request(app).get('/nada');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});
