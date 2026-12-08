# SPEC-002 · Valoraciones de eventos

> Estado: aprobada · Fase SDLC: Development · Origen: sesión de SDD (mini-spec autocontenida)

## 1. Contexto

Queremos saber qué tal han salido los eventos. Las personas asistentes podrán valorar un evento ya celebrado con una puntuación de 1 a 5 y un comentario opcional, y cualquiera podrá consultar la media.

## 2. Alcance

**Incluido**
- Crear una valoración de un evento celebrado.
- Consultar las valoraciones de un evento con su media.

**Fuera de alcance**
- Editar o borrar valoraciones.
- Comprobar que quien valora estuvo inscrito.
- Moderación de comentarios, autenticación, persistencia real.

## 3. Requisitos funcionales

- **RF-1** `POST /events/:id/ratings` con cuerpo `{ "email": string, "score": number, "comment"?: string }` crea una valoración.
- **RF-2** `email` es obligatorio, con formato de email; se guarda normalizado (minúsculas, sin espacios a los lados).
- **RF-3** `score` es obligatorio y debe ser un **entero** entre 1 y 5 (ambos incluidos). `"4"` (string) o `4.5` no son válidos.
- **RF-4** `comment` es opcional; si viene, es un string de 500 caracteres como máximo, que se guarda sin espacios a los lados. Un comentario vacío o solo con espacios se guarda como `null`.
- **RF-5** Solo se pueden valorar eventos ya celebrados (fecha del evento ≤ ahora).
- **RF-6** Cada email puede valorar un mismo evento una sola vez (comparación normalizada, como en RF-2).
- **RF-7** `GET /events/:id/ratings` devuelve el número de valoraciones, la media y la lista.
- **RF-8** La media se redondea a **1 decimal**. Si no hay valoraciones, la media es `null` (no `0`).

## 4. Contrato

### `POST /events/:id/ratings`

| Caso | Status | `error.code` |
|---|---|---|
| Valoración creada | 201 | — |
| Datos no válidos | 400 | `VALIDATION_ERROR` (con `details` por campo) |
| El evento no existe | 404 | `NOT_FOUND` |
| El evento todavía no se ha celebrado | 422 | `EVENT_NOT_FINISHED` |
| Ese email ya valoró el evento | 409 | `ALREADY_RATED` |

Respuesta 201:

```json
{
  "id": "9f2a…",
  "eventId": "evt-pasado",
  "email": "ada@example.com",
  "score": 4,
  "comment": "Muy práctico",
  "createdAt": "2026-06-01T10:00:00.000Z"
}
```

### `GET /events/:id/ratings`

Respuesta 200 (404 `NOT_FOUND` si el evento no existe):

```json
{
  "eventId": "evt-pasado",
  "count": 3,
  "average": 4.3,
  "items": [ { "id": "…", "eventId": "evt-pasado", "email": "ada@example.com", "score": 4, "comment": "Muy práctico", "createdAt": "…" } ]
}
```

`items` va ordenado por `createdAt` **descendente** (las más recientes primero).

## 5. Criterios de aceptación

- **CA-1** Dado un evento celebrado, cuando lo valoro con `score` 4 y un comentario, entonces recibo 201 y `GET …/ratings` muestra `count` 1 y `average` 4.
- **CA-2** Dadas las valoraciones 5, 4 y 4, cuando consulto, entonces `average` es 4.3.
- **CA-3** Dado un evento sin valoraciones, cuando consulto, entonces `count` es 0, `average` es `null` e `items` es `[]`.
- **CA-4** Dado un evento futuro, cuando lo valoro, entonces recibo 422 `EVENT_NOT_FINISHED`.
- **CA-5** Dado que `ada@example.com` ya valoró el evento, cuando ` Ada@Example.com` lo valora otra vez, entonces recibo 409 `ALREADY_RATED`.
- **CA-6** Dado un `score` de 0, 6, 4.5 o `"4"`, cuando valoro, entonces recibo 400 `VALIDATION_ERROR` con `field: "score"` en `details`.
- **CA-7** Dado un comentario de 501 caracteres, cuando valoro, entonces recibo 400 con `field: "comment"`.
- **CA-8** Dado un id inexistente, cuando valoro o consulto, entonces recibo 404 `NOT_FOUND`.

## 6. Requisitos no funcionales

- Mismo formato de error que el resto de la API.
- Las reglas que dependan de "ahora" usan el `clock` inyectado.
- Cada criterio de aceptación tiene al menos un test automatizado.
- No se modifican los tests existentes.
