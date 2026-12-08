# EDEM Eventos API

API REST mínima de eventos (Node.js + Express 5, persistencia en memoria) usada en la clase de Claude Code del Máster en Desarrollo Web, IA aplicada y DevOps de EDEM.

## Requisitos

- Node.js 20 o superior (`node -v`)
- Git

## Arrancar

```bash
npm install
npm test          # suite de Jest + Supertest
npm start         # http://localhost:3000 con datos de ejemplo
```

## Endpoints actuales

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/health` | Comprobación de vida |
| GET | `/events` | Lista de eventos ordenada por fecha |
| GET | `/events/:id` | Detalle de un evento (404 si no existe) |
| POST | `/events` | Crea un evento `{ title, date, capacity }` |

Documentación interactiva en http://localhost:3000/docs (Scalar, cargado desde un CDN: necesita internet). La especificación está en `api-docs/openapi.json` y se mantiene a mano.

Cualquier fichero de `public/` se sirve en `/` (por ejemplo, `public/index.html` en http://localhost:3000). La carpeta no existe al principio: se usa en el experimento de front de la clase.

Errores, siempre con el mismo formato:

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "...", "details": [{ "field": "date", "message": "..." }] } }
```

## Estructura

```
api-docs/                   documentación OpenAPI, servida en /docs
src/
  app.js                    factoría createApp({ eventsRepository, clock })
  server.js                 arranque con datos de ejemplo
  errors.js                 HttpError y helpers (badRequest, notFound)
  middleware/errors.js      404 de rutas y manejador de errores único
  events/
    events.routes.js        capa HTTP
    events.service.js       reglas de negocio
    events.validation.js    validación de entrada
    events.repository.js    repositorio en memoria
test/
  helpers.js                buildApp() con repositorio limpio y reloj fijo
  events.test.js
specs/                      especificaciones de las funcionalidades a desarrollar
```

## Probar a mano

```bash
curl -s localhost:3000/events
curl -s -X POST localhost:3000/events -H 'Content-Type: application/json' \
  -d '{"title":"Taller de IA","date":"2030-03-01T16:00:00Z","capacity":2}'
```
