// Ruta del home. El contenido real vive en components/map-home:
// - map-home.tsx (Android/iOS): mapa a pantalla completa
// - map-home.web.tsx (navegador): mapa arriba y lista abajo
// Va separado porque expo-router no resuelve variantes .web para las rutas sin
// una versión base, y Metro sí lo hace con los componentes comunes.

import MapHome from '@/components/map-home';

export default MapHome;
