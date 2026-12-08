const MAX_TITLE_LENGTH = 100;
const MAX_CAPACITY = 1000;

// Devuelve una lista de errores por campo. Lista vacía = entrada válida.
function validateEventInput(input, now) {
  const errors = [];
  const { title, date, capacity } = input ?? {};

  if (typeof title !== 'string' || title.trim() === '') {
    errors.push({ field: 'title', message: 'title es obligatorio' });
  } else if (title.trim().length > MAX_TITLE_LENGTH) {
    errors.push({ field: 'title', message: `title admite como máximo ${MAX_TITLE_LENGTH} caracteres` });
  }

  const parsedDate = typeof date === 'string' ? new Date(date) : null;
  if (!parsedDate || Number.isNaN(parsedDate.getTime())) {
    errors.push({ field: 'date', message: 'date debe ser una fecha ISO 8601 válida' });
  } else if (parsedDate <= now) {
    errors.push({ field: 'date', message: 'date debe estar en el futuro' });
  }

  if (!Number.isInteger(capacity) || capacity < 1 || capacity > MAX_CAPACITY) {
    errors.push({ field: 'capacity', message: `capacity debe ser un entero entre 1 y ${MAX_CAPACITY}` });
  }

  return errors;
}

module.exports = { validateEventInput, MAX_TITLE_LENGTH, MAX_CAPACITY };
