# Cumpleaños — Aplicación web interactiva 💜

Experiencia personalizada con Next.js y TypeScript: cumpleaños, recuerdos, playlist, escape room, ánimo, botiquín y una zona de sorpresa.

## Desarrollo

Requiere Node.js 20+ y pnpm 8+.

```bash
pnpm install
pnpm dev
pnpm build
pnpm test   # Comprueba los tipos de TypeScript
pnpm lint
```

El frontend activo está en `apps/frontend`. También puede ejecutarse desde ese directorio con `npm ci` y `npm run dev`. La aplicación anterior de Spring Boot queda en `legacy/` como referencia histórica.

## Configuración

Las variables del entorno se configuran en Vercel o en `apps/frontend/.env.local` (no subir ese archivo):

- `NEXT_PUBLIC_BIRTHDAY_CODE`: código de entrada de la experiencia.
- `TELEGRAM_BOT_TOKEN` y `TELEGRAM_CHAT_ID`: configuración opcional del botón SOS.

El código de entrada y la comprobación de progreso de las salas son mecanismos del cliente, no autenticación robusta. Los archivos de `public/` son accesibles mediante sus URLs; no almacenes contenido que necesite privacidad real sin protección del servidor.

## Recuerdos y música

- La bóveda detecta imágenes JPG, JPEG, PNG, GIF y WebP de `apps/frontend/public/images/boveda/`. Las descargas conservan el archivo original. Los HEIC se mantienen en el repositorio, pero es necesario convertirlos a un formato compatible para verlos en la galería.
- La playlist muestra un solo reproductor oficial de Spotify al seleccionar un tema; el acceso externo a Spotify permanece disponible.

## Documentación

Consulta [el contexto del proyecto](./docs/CONTEXT.md) y [las especificaciones](./docs/arquitectura/specs/) para el historial y requisitos.
