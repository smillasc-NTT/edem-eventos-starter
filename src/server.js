const { createApp } = require('./app');
const { createEventsRepository } = require('./events/events.repository');

const PORT = process.env.PORT || 3000;

// Datos de ejemplo para probar a mano con curl o Postman.
const eventsRepository = createEventsRepository([
  { id: 'evt-docker', title: 'Taller de Docker', date: '2030-01-15T16:00:00.000Z', capacity: 20, createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'evt-react', title: 'Meetup React Valencia', date: '2030-02-10T18:30:00.000Z', capacity: 3, createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'evt-pasado', title: 'Charla de Git (ya celebrada)', date: '2020-05-05T17:00:00.000Z', capacity: 50, createdAt: '2020-01-01T00:00:00.000Z' },
]);

createApp({ eventsRepository }).listen(PORT, () => {
  console.log(`API escuchando en http://localhost:${PORT}`);
});
