const express = require('express');
const { createEventsService } = require('./events.service');

function createEventsRouter({ eventsRepository, clock }) {
  const router = express.Router();
  const service = createEventsService({ eventsRepository, clock });

  router.get('/', (req, res) => {
    res.json(service.list());
  });

  router.get('/:id', (req, res) => {
    res.json(service.getById(req.params.id));
  });

  router.post('/', (req, res) => {
    const event = service.create(req.body);
    res.status(201).location(`/events/${event.id}`).json(event);
  });

  return router;
}

module.exports = { createEventsRouter };
