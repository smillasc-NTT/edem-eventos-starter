const path = require('path');
const express = require('express');
const { createEventsRepository } = require('./events/events.repository');
const { createEventsRouter } = require('./events/events.routes');
const { notFoundHandler, errorHandler } = require('./middleware/errors');

// Factoría de la app: las dependencias se inyectan para poder testear
// con un repositorio limpio y un reloj fijo.
function createApp({
  eventsRepository = createEventsRepository(),
  clock = () => new Date(),
} = {}) {
  const app = express();
  app.use(express.json());
  // Ficheros estáticos (front de ejemplo): public/index.html se sirve en /.
  app.use(express.static(path.join(__dirname, '..', 'public')));

  // Documentación de la API (Scalar + OpenAPI) en /docs.
  app.use('/docs', express.static(path.join(__dirname, '..', 'api-docs')));

  app.get('/health', (req, res) => res.json({ status: 'ok' }));
  app.use('/events', createEventsRouter({ eventsRepository, clock }));

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
