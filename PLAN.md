# Plan para terminar Precios al Toque

Escrito el 21/12/2026, después de una revisión general de la app.

## Dónde estamos

La app funciona de punta a punta: un comercio se registra y publica precios, y un
vecino los busca, los compara, ve los comercios en el mapa y los puntúa. **Lo que
falta no es sobre todo código: son comercios.** Hoy la base tiene uno, con dos
precios. Por eso el plan apunta a llegar rápido a una prueba real en un barrio, y
deja las funciones nuevas para después.

## Etapa 1 — Dejar firme lo que ya está

| Qué | Quién | Listo cuando |
|---|---|---|
| Subir la rama `mejoras/revision-general` a GitHub y unirla a `main` | Tomás aprueba | El control "Verificar" da verde en GitHub |
| Reactivar el vigilante de Supabase: GitHub → pestaña Actions → "Supabase - vigilar y despertar" → Enable workflow → Run workflow | Tomás | La corrida termina en verde. Si da 401, hay que renovar el token `SUPABASE_ACCESS_TOKEN` |
| ~~Correr [supabase/hardening.sql](supabase/hardening.sql)~~ | Claude | Hecho el 21/12/2026 |
| Probar en un celular Android: mapa, ubicación, buscar, cargar y editar un precio | Tomás | Nada raro, o una lista de lo raro |

El vigilante es lo más urgente: mientras esté apagado, si Supabase pausa la base
la app deja de funcionar y nadie se entera.

## Etapa 2 — Lo mínimo para darle la app a un desconocido

1. **Publicar la versión web.** Es la forma más rápida de que un comerciante la use:
   un link por WhatsApp, sin instalar nada, también en iPhone.
   Con la cuenta de Expo: `npm run build:web` y después `npx eas-cli@latest deploy`.
2. **"Olvidé mi contraseña".** Hoy no existe: quien se la olvida pierde su comercio.
   Necesita la web publicada (el link del mail tiene que abrir en algún lado) y un
   servicio de envío de mails, porque el que trae Supabase es solo para pruebas.
3. **Editar nombre y dirección del comercio.** Hoy solo se cambian rubro y ubicación.
4. **Borrar la cuenta y política de privacidad.** Google Play exige las dos cosas a
   las apps con registro. Además la app guarda emails y ubicaciones de comercios.
5. **Actualizar Expo** del SDK 54 al más nuevo (hoy, 58), de a una versión. Elimina
   las vulnerabilidades que quedan en las herramientas de compilación y permite
   volver a usar el Expo Go de la tienda. Conviene hacerlo antes de Google Play, y
   hay que probarlo en un celular.

**Listo cuando** alguien que no conoce la app puede registrarse, cargar cinco precios
y recuperar su contraseña sin pedir ayuda.

## Etapa 3 — Prueba piloto en un solo barrio

- Elegir **unas pocas cuadras**, no una ciudad: comparar solo sirve si hay varios
  comercios cerca que venden lo mismo.
- Sumar **10 comercios en persona**, de 2 o 3 rubros que se repitan (verdulerías,
  almacenes, panaderías), y cargar con cada uno sus 15 productos más vendidos.
- Después, pasarles el link a unos 30 vecinos.
- Mirar durante un mes: cuántos comercios **actualizan solos** sus precios la segunda
  semana, qué busca la gente y no encuentra, y cuántos vecinos vuelven.

**Cómo decidir:** si al mes al menos la mitad de los comercios sigue actualizando,
vale la pena seguir. Si no, el problema es el esfuerzo de cargar, y eso se resuelve
antes que cualquier función nueva (por ejemplo, un botón "siguen todos iguales",
carga desde una foto de la lista, o que los vecinos avisen que un precio cambió).

## Etapa 4 — Google Play

1. APK de prueba: `npx eas-cli@latest build --platform android --profile preview`.
2. Cuenta de desarrollador de Google (pago único, unos USD 25).
3. Prueba cerrada: a las cuentas personales nuevas Google les pide 12 personas
   probando durante 14 días. Los vecinos y comercios del piloto sirven para eso.
4. Capturas, descripción y publicación.

Confirmar los requisitos en Google Play Console al llegar acá, porque cambian seguido.
iPhone queda cubierto por la web; el App Store cuesta unos USD 99 por año.

## Etapa 5 — Recién con usuarios reales

Ordenado por lo que suele aportar más:

1. Lista de compras: elegir varios productos y ver en qué comercio sale menos el total.
2. Reportar un precio desactualizado.
3. Avisos cuando baja un producto que seguís.
4. Foto del producto y horarios del comercio.
5. Pedidos para retirar.

## Deudas técnicas conocidas

- La app descarga **todos** los comercios y precios al abrir. Con unos miles de
  precios va a ser lento: ahí hay que pasar la búsqueda al servidor, por zona.
- La tabla `ratings` deja leer qué usuario (su identificador, no su email) votó a qué
  comercio. Conviene exponer solo los promedios.
- El mapa usa los servidores gratuitos de OpenStreetMap, pensados para poco tráfico.
- El plan gratuito de Supabase pausa la base. Con comercios reales dependiendo de la
  app, pasar al plan Pro.
- Quedaron archivos de la plantilla de Expo sin uso: `app/modal.tsx`,
  `scripts/reset-project.js` (**no ejecutarlo: vacía la app**), `hello-wave`,
  `parallax-scroll-view`, `external-link`, `collapsible`, `icon-symbol` y los
  `react-logo*.png`.
