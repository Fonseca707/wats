# Produccion Real

## Objetivo

Pasar de un prototipo local con backend propio a una aplicacion web real con:

- frontend web publico
- API backend remota
- base de datos remota
- control de estados de mensajes
- observabilidad y configuracion por entorno

## Arquitectura recomendada

### Frontend

Responsabilidad:

- mostrar la cola de mensajes
- cargar el siguiente pendiente
- preparar el chat en `web.whatsapp.com/send`
- disparar la accion de envio desde la interfaz
- consumir la API remota

Tecnologias posibles:

- HTML/CSS/JS como base actual
- o luego migrar a React/Vite si hace falta escalar la interfaz

Despliegue sugerido:

- Vercel
- Netlify
- Cloudflare Pages

### Backend API

Responsabilidad:

- exponer endpoints HTTP para mensajes
- validar datos
- entregar el siguiente mensaje pendiente
- marcar estados con `sent`
- registrar auditoria minima

Tecnologia sugerida:

- Node.js + Express

Rutas base:

- `GET /api/health`
- `GET /api/messages`
- `GET /api/messages/next`
- `POST /api/messages/:id/status`
- `POST /api/messages`

Despliegue sugerido:

- Railway
- Render
- Fly.io
- un VPS si quieres control total

### Base de datos

Responsabilidad:

- persistir mensajes
- guardar estados reales
- permitir reintentos controlados
- soportar multiples clientes o maquinas

Opcion recomendada:

- PostgreSQL

Opciones validas para empezar:

- Supabase
- Neon
- Railway Postgres

Tabla sugerida:

```sql
create table messages (
  id text primary key,
  phone text not null,
  message text not null,
  sent boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  sent_at timestamptz,
  source text,
  notes text
);
```

## Flujo en produccion

1. El frontend consulta `GET /api/messages/next`
2. La API busca el siguiente registro con `sent = false`
3. El frontend carga numero y mensaje
4. El usuario pulsa el boton principal de envio
5. WhatsApp Web abre el chat
6. La extension local completa el click de `Enviar`
7. La extension local puede cerrar la pestaña abierta
8. El frontend llama `POST /api/messages/:id/status` con `sent`
9. La API actualiza la base de datos

## Lo que debe quedarse local

- la extension de Chrome para WhatsApp Web
- la sesion iniciada de WhatsApp Web

Eso no debe ir al servidor.

## Lo que debe salir de local

- `data/messages.json`
- la persistencia de estados
- la cola compartida
- cualquier control de multiples usuarios o maquinas

## Seguridad minima

- no exponer endpoints de escritura sin autenticacion
- usar token o sesion para cambiar estados
- registrar quien cambio un mensaje
- validar formato del numero en backend
- aplicar rate limiting en la API

## Observabilidad minima

- logs de lectura y cambio de estado
- conteo de pendientes
- conteo de enviados
- conteo de fallos

## Evolucion del repo

Estado actual:

- `index.html`, `app.js`, `styles.css`
- `server.js`
- `src/`
- `browser-extension/`
- `data/messages.json`

Estado recomendado a mediano plazo:

- `frontend/`
- `backend/`
- `docs/`
- `browser-extension/`

Ejemplo:

```text
WhatsApp-menss/
  frontend/
    index.html
    app.js
    styles.css
  backend/
    src/
      server.js
      routes/
      services/
      db/
  browser-extension/
  docs/
```

## Decision actual

Mientras sigamos en pruebas:

- mantener el backend local
- mantener el frontend simple
- mantener la extension local
- usar polling aleatorio entre `20s` y `40s`

Cuando el flujo este estable:

- mantener PostgreSQL como fuente principal
- desplegar la API remota
- servir el frontend por hosting web
