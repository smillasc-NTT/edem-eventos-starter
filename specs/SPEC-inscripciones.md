# SPEC-001 · Inscripciones a eventos

> Estado: aprobada · Fase SDLC: Development · Origen: sesión de SDD (mini-spec autocontenida)

## 1. Contexto

Hoy la API permite crear y consultar eventos, pero no hay forma de apuntarse. Los organizadores necesitan que las personas se inscriban con su nombre y email, sin superar el aforo del evento.

## 2. Alcance

**Incluido**
- Inscribir a una persona en un evento.
- Consultar las inscripciones y las plazas libres de un evento.

**Fuera de alcance**
- Cancelar inscripciones.
- Listas de espera.
- Autenticación, notificaciones por email, persistencia real (seguimos en memoria).

## 3. Requisitos funcionales

- **RF-1** `POST /events/:id/registrations` con cuerpo `{ "name": string, "email": string }` crea una inscripción.
- **RF-2** `name` es obligatorio (sin espacios a los lados, 1–80 caracteres). `email` es obligatorio y debe tener formato de email.
- **RF-3** Una persona solo puede inscribirse una vez por evento. Dos emails que solo se diferencian en mayúsculas/minúsculas o espacios a los lados son el mismo email. Se guarda normalizado (minúsculas, sin espacios).
- **RF-4** No se admiten más inscripciones que `capacity`.
- **RF-5** No se admiten inscripciones a eventos cuya fecha ya ha pasado (fecha del evento ≤ ahora).
- **RF-6** `GET /events/:id/registrations` devuelve las inscripciones del evento junto con el aforo y las plazas libres.

## 4. Contrato

### `POST /events/:id/registrations`

| Caso | Status | `error.code` |
|---|---|---|
| Inscripción creada | 201 | — |
| `name` o `email` no válidos | 400 | `VALIDATION_ERROR` (con `details` por campo) |
| El evento no existe | 404 | `NOT_FOUND` |
| El email ya está inscrito en ese evento | 409 | `ALREADY_REGISTERED` |
| El evento no tiene plazas libres | 409 | `EVENT_FULL` |
| El evento ya se ha celebrado | 422 | `EVENT_CLOSED` |

Respuesta 201:

```json
{
  "id": "b3c1…",
  "eventId": "evt-react",
  "name": "Ada Lovelace",
  "email": "ada@example.com",
  "createdAt": "2026-06-01T10:00:00.000Z"
}
```

### `GET /events/:id/registrations`

Respuesta 200 (404 `NOT_FOUND` si el evento no existe):

```json
{
  "eventId": "evt-react",
  "capacity": 3,
  "registered": 1,
  "available": 2,
  "items": [ { "id": "…", "eventId": "evt-react", "name": "Ada Lovelace", "email": "ada@example.com", "createdAt": "…" } ]
}
```

`items` va ordenado por `createdAt` ascendente.

## 5. Criterios de aceptación

- **CA-1** Dado un evento futuro con plazas, cuando me inscribo con datos válidos, entonces recibo 201 y `GET …/registrations` muestra `registered` = 1.
- **CA-2** Dado que `ada@example.com` está inscrita, cuando `  ADA@Example.com ` intenta inscribirse en el mismo evento, entonces recibo 409 `ALREADY_REGISTERED`.
- **CA-3** Dado un evento con `capacity` 2 y 2 inscripciones, cuando una tercera persona se inscribe, entonces recibo 409 `EVENT_FULL`.
- **CA-4** Dado un evento cuya fecha ya ha pasado, cuando alguien se inscribe, entonces recibo 422 `EVENT_CLOSED`.
- **CA-5** Dado un id de evento inexistente, cuando me inscribo o consulto inscripciones, entonces recibo 404 `NOT_FOUND`.
- **CA-6** Dado un email sin `@` o un `name` vacío, cuando me inscribo, entonces recibo 400 `VALIDATION_ERROR` con el campo afectado en `details`.

## 6. Requisitos no funcionales

- Mismo formato de error que el resto de la API.
- Toda regla que dependa de "ahora" usa el `clock` inyectado (los tests no pueden depender de la hora real).
- Cada criterio de aceptación tiene al menos un test automatizado.
