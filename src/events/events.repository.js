const { randomUUID } = require('node:crypto');

// Repositorio en memoria. Misma interfaz que tendría uno con MongoDB,
// para poder sustituirlo sin tocar servicio ni rutas.
function createEventsRepository(initialEvents = []) {
  const events = new Map(initialEvents.map((e) => [e.id, { ...e }]));

  return {
    findAll() {
      return [...events.values()].sort((a, b) => a.date.localeCompare(b.date));
    },
    findById(id) {
      return events.get(id) ?? null;
    },
    create(data) {
      const event = { id: randomUUID(), ...data };
      events.set(event.id, event);
      return event;
    },
  };
}

module.exports = { createEventsRepository };
