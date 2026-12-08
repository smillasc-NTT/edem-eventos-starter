const { badRequest, notFound } = require('../errors');
const { validateEventInput } = require('./events.validation');

// Reglas de negocio. No sabe nada de HTTP salvo los errores de dominio.
// `clock` se inyecta para que los tests controlen "ahora".
function createEventsService({ eventsRepository, clock }) {
  return {
    list() {
      return eventsRepository.findAll();
    },

    getById(id) {
      const event = eventsRepository.findById(id);
      if (!event) throw notFound(`No existe el evento ${id}`);
      return event;
    },

    create(input) {
      const errors = validateEventInput(input, clock());
      if (errors.length > 0) throw badRequest('Datos del evento no válidos', errors);

      return eventsRepository.create({
        title: input.title.trim(),
        date: new Date(input.date).toISOString(),
        capacity: input.capacity,
        createdAt: clock().toISOString(),
      });
    },
  };
}

module.exports = { createEventsService };
