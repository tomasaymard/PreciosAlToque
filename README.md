# Precios al Toque

App móvil para comparar precios de productos en locales cercanos. Pensada para el mercado argentino: los vecinos buscan dónde está más barato lo que necesitan, y los comerciantes cargan y actualizan sus precios para ganar visibilidad.

## Estado

Proyecto en desarrollo. Versión actual: 0.1.0.

Construido con **Expo (React Native)** sobre **Supabase** (base de datos compartida + autenticación). Ya funciona el flujo completo: los comercios se registran y cargan precios, los vecinos buscan un producto y ven los precios ordenados por valor o por cercanía, en una lista o en el mapa. Corre en Android, iOS y navegador. Lo que falta está en [PLAN.md](PLAN.md).

## Stack

- **Frontend**: React Native + Expo Router (file-based routing)
- **Lenguaje**: TypeScript
- **Estado**: Context API
- **Backend**: Supabase (Postgres + Auth + Row Level Security)
- **Geolocalización**: expo-location + distancia haversine propia (`lib/geo.ts`)
- **Mapa**: Leaflet + OpenStreetMap, sin claves ni tarjeta de crédito (`lib/leaflet-map.ts`)

## Desarrollo

```bash
npm install
npx expo start
```

Después se escanea el QR con la app **Expo Go** (Android) para ver la app en el celular. El proyecto usa el SDK 54 de Expo y la tienda solo ofrece Expo Go para el SDK más nuevo: la versión que corresponde se baja de https://expo.dev/go.

Antes de subir un cambio (GitHub corre lo mismo solo, ver [ci.yml](.github/workflows/ci.yml)):

```bash
npm run typecheck
npm run lint
npm test
npm run build:web
```

Requiere un archivo `.env` en la raíz (no versionado) con:

```
EXPO_PUBLIC_SUPABASE_URL=<url del proyecto Supabase>
EXPO_PUBLIC_SUPABASE_KEY=<publishable key>
```

El schema de la base está en [supabase/schema.sql](supabase/schema.sql) — se pega en el SQL Editor de Supabase y es idempotente (se puede correr más de una vez).

## Base de datos

El schema vive en [supabase/](supabase/) y se corre en el SQL Editor de Supabase:

1. [supabase/schema.sql](supabase/schema.sql) — comercios y precios (base).
2. [supabase/ratings.sql](supabase/ratings.sql) — puntuaciones de comercios (estrellas).
3. [supabase/business_category.sql](supabase/business_category.sql) — rubro del comercio.
4. [supabase/product_categories.sql](supabase/product_categories.sql) — categorías de productos.
5. [supabase/hardening.sql](supabase/hardening.sql) — ajustes de seguridad y rendimiento.

[supabase/heartbeat.sql](supabase/heartbeat.sql) quedó de un intento anterior de evitar la pausa y ya no se usa.

Todos son idempotentes (se pueden correr más de una vez).

## Nota sobre el plan gratuito de Supabase

El proyecto se pausa solo tras ~7 días sin actividad, y las llamadas de la app
no siempre alcanzan para evitarlo. El workflow
[supabase-autorestore.yml](.github/workflows/supabase-autorestore.yml) revisa el
estado cada hora y, si está pausado, lo despierta. Necesita el secreto
`SUPABASE_ACCESS_TOKEN` en GitHub, que vence: si empieza a fallar con 401, hay
que generar otro. El plan Pro elimina el problema por completo.

## Mails (recuperar contraseña)

La app manda un código por mail desde "¿Olvidaste tu contraseña?"
([app/recuperar.tsx](app/recuperar.tsx)). Hacen falta dos cosas en el panel de
Supabase:

1. **Authentication → Emails → SMTP Settings:** un servicio de envío propio. Sin
   eso, Supabase solo les escribe a los miembros del equipo. Con una cuenta de
   Gmail dedicada: host `smtp.gmail.com`, puerto `465`, usuario y remitente la
   dirección de Gmail, y como contraseña una "contraseña de aplicación" de Google
   (pide tener la verificación en dos pasos). Nunca guardarla en este repositorio.
2. **Authentication → Emails → Templates → Reset password:** el texto de
   [supabase/templates/recovery.html](supabase/templates/recovery.html).

Con SMTP propio Supabase arranca en 30 mails por hora (Authentication → Rate
Limits). Si la app crece, conviene un dominio propio y un servicio como Resend o
Brevo.

## Publicar la versión web

Está en **https://precios-al-toque.expo.app** (EAS Hosting, cuenta de Expo
`tomasaymard`). Para publicar una versión nueva:

```bash
npx eas-cli@latest login
npm run build:web
npx eas-cli@latest deploy --prod
```

La dirección principal puede tardar unos minutos en mostrar el cambio. El link con
código que imprime el comando muestra la versión nueva al instante.

## Compilar el APK (Android)

La configuración ya está lista ([eas.json](eas.json), con el perfil `preview` que
genera un APK instalable). Hace falta una cuenta gratis en https://expo.dev:

```bash
npx eas-cli@latest login
npx eas-cli@latest build --platform android --profile preview
```

El APK compila en la nube de Expo (~15 min) y queda descargable desde un link.

## Roadmap

- [x] Fase 1: Limpieza del repo y unificación en una sola versión React Native
- [x] Fase 2: Backend con Supabase (auth real, DB compartida, multi-usuario)
- [x] Fase 3a: Geolocalización con `expo-location` — distancia en resultados y orden por cercanía
- [x] Fase 3b: Mapa real con Leaflet + OpenStreetMap (home con comercios y buscador)
- [x] Rediseño visual: identidad propia (verde + Nunito), tabs Mapa/Buscar/Mi negocio
- [x] Cuentas de cliente + puntuaciones de comercios (estrellas)
- [x] Categorías de productos y filtros
- [x] Versión web con mapa y puntuaciones

Lo que sigue está en [PLAN.md](PLAN.md).

## Licencia

Ver [LICENSE](LICENSE).
