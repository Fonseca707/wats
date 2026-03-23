# WhatsApp-menss

Herramienta operativa para cargar mensajes pendientes desde un backend, prepararlos en `web.whatsapp.com/send` y marcar su estado en la fuente de datos.

## Estado actual

El proyecto funciona con dos capas:

- frontend local en `index.html`
- backend en `server.js` y `src/server.js`

La fuente de datos puede ser:

- `json` con `data/messages.json`
- `postgres` con Supabase u otro PostgreSQL remoto

El flujo de envio esta fijado sobre `web.whatsapp.com/send`.

## Lo que hace

- consulta pendientes desde la API
- muestra una cola visible de pendientes
- carga el siguiente registro util
- prepara el chat en WhatsApp Web
- al confirmar, marca el registro con `sent = true`
- sincroniza automaticamente en una ventana aleatoria entre `20s` y `40s`

## Lo que no hace

No envia todos los pendientes con un solo boton. El flujo queda pensado para revisar y despachar registros individualmente.

## Requisitos

- Windows
- Node.js instalado
- Chrome
- sesion iniciada en WhatsApp Web
- extension local cargada si quieres que el click en `Enviar` se complete automaticamente

## Arranque rapido

Puedes usar cualquiera de estos archivos:

- `start.bat`
- `start.ps1`

O manualmente:

```bash
npm install
npm start
```

Luego abre:

- `http://localhost:3000`

## Extension de Chrome

La extension en `browser-extension/` es la pieza que puede pulsar `Enviar` dentro de WhatsApp Web despues de tu confirmacion y cerrar la pestaña abierta a los 30 segundos.

Para cargarla:

1. Abre `chrome://extensions`
2. Activa `Developer mode`
3. Pulsa `Load unpacked`
4. Selecciona la carpeta `browser-extension/`

Si haces cambios en la extension, usa `Reload` en `chrome://extensions` antes de probar.

## Variables de entorno

Archivo base:

- `.env.example`

### Modo JSON

```env
PORT=3000
DATA_PROVIDER=json
DATA_FILE=./data/messages.json
```

### Modo PostgreSQL / Supabase

```env
PORT=3000
DATA_PROVIDER=postgres
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/postgres
```

## Supabase

### Tabla

Esquema base en:

- `db/schema.sql`

La tabla `messages` debe tener al menos:

- `id`
- `phone`
- `message`
- `sent`
- `created_at`
- `updated_at`
- `sent_at`

### Migracion desde `status text`

Si tu tabla actual todavia tiene `status` como texto, en Supabase puedes migrarla asi:

```sql
alter table public.messages
add column if not exists sent boolean not null default false;

update public.messages
set sent = lower(coalesce(status, '')) = 'sent'
where sent = false;

alter table public.messages
drop column if exists status;

create index if not exists idx_messages_status_created_at
on public.messages (sent, created_at);
```

### Conexion correcta

Para este proyecto conviene usar la URI de `Session pooler`, no `Direct connection`, porque el entorno local puede necesitar compatibilidad IPv4.

### Seed

Archivo de carga inicial:

- `data/messages-seed.csv`

## API

La app usa estas rutas:

- `GET /api/health`
- `GET /api/messages`
- `GET /api/messages/next`
- `POST /api/messages/:id/status`

Ejemplo de actualizacion:

```json
{
  "sent": "true"
}
```

El backend recibe `status: "sent"` por compatibilidad de API, pero internamente lo traduce a `sent = true`.

## Estructura

- `index.html`
- `app.js`
- `styles.css`
- `server.js`
- `src/config.js`
- `src/server.js`
- `src/stores/jsonStore.js`
- `src/stores/postgresStore.js`
- `data/messages.json`
- `data/messages-seed.csv`
- `db/schema.sql`
- `docs/PRODUCCION_REAL.md`

## Produccion real

La organizacion objetivo para una version mas seria esta en:

- `docs/PRODUCCION_REAL.md`

## Entrega Windows

Guia de instalacion y uso en otro PC Windows:

- `docs/ENTREGA_WINDOWS.md`
