const { createApp } = require('../src/app');
const { createEventsRepository } = require('../src/events/events.repository');

// "Ahora" fijo para todos los tests: 1 de junio de 2026, 10:00 UTC.
const NOW = new Date('2026-06-01T10:00:00.000Z');

// App nueva por test: repositorio vacío (o con los eventos indicados) y reloj fijo.
function buildApp({ events = [], now = NOW } = {}) {
  const eventsRepository = createEventsRepository(events);
  const app = createApp({ eventsRepository, clock: () => now });
  return { app, eventsRepository };
}

const validEvent = (overrides = {}) => ({
  title: 'Taller de testing',
  date: '2026-07-01T16:00:00.000Z',
  capacity: 10,
  ...overrides,
});

module.exports = { buildApp, validEvent, NOW };
