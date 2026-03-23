# Entrega Windows

## Objetivo

Dejar `WhatsApp-menss` listo para copiarlo a otro computador Windows y usarlo con el menor roce posible.

## Lo que se entrega

Entrega la carpeta completa del proyecto, incluyendo:

- `index.html`
- `app.js`
- `styles.css`
- `server.js`
- `src/`
- `browser-extension/`
- `db/`
- `data/`
- `start.bat`
- `start.ps1`
- `.env`

No hace falta entregar `node_modules/` si prefieres una copia mas ligera. `start.bat` y `start.ps1` instalan dependencias si faltan.

## Requisitos del otro PC

- Windows
- Node.js instalado
- Google Chrome instalado
- acceso a internet si la fuente es Supabase/PostgreSQL remoto
- credenciales o sesion ya iniciada en WhatsApp Web

## Instalacion en el otro PC

1. Copia la carpeta del proyecto a cualquier ubicacion.
2. Verifica que el archivo `.env` tenga la configuracion correcta.
3. Abre `chrome://extensions`.
4. Activa `Developer mode`.
5. Pulsa `Load unpacked`.
6. Selecciona la carpeta `browser-extension/`.
7. Inicia sesion en WhatsApp Web en Chrome.

## Arranque recomendado

La forma mas simple es ejecutar:

- `start.bat`

Alternativa:

- `start.ps1`

Ambos hacen esto:

- verifican `Node.js`
- instalan dependencias si faltan
- abren `http://localhost:3000`
- levantan el servidor local

## Verificacion rapida

Despues de arrancar:

1. Abre `http://localhost:3000`.
2. Revisa que la app cargue pendientes.
3. Pulsa `Sincronizar ahora`.
4. Pulsa `Enviar siguiente`.
5. Verifica que:
   - se abra WhatsApp Web
   - la extension complete el envio si esta cargada
   - la pestaña se cierre sola a los 30 segundos
   - el registro pase a `sent = true`

## Si algo falla

### No arranca

- revisa que `Node.js` este instalado
- abre una terminal en la carpeta y prueba `npm.cmd install`
- luego `npm.cmd start`

### No carga mensajes

- revisa el archivo `.env`
- si usas Supabase, confirma que `DATA_PROVIDER=postgres`
- confirma que `DATABASE_URL` sea la del `Session pooler`

### No envia o no cierra la pestaña

- recarga la extension en `chrome://extensions`
- verifica que la sesion de WhatsApp Web siga activa

## Estado final esperado

Si todo esta bien, en Windows el producto queda operable asi:

- doble clic en `start.bat`
- Chrome con extension cargada
- WhatsApp Web con sesion iniciada
- backend local conectado a JSON o PostgreSQL
