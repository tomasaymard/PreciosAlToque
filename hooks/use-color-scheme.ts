// La app tiene un solo diseño, claro (paleta Brand en constants/theme.ts).
// La plantilla original de Expo traía soporte de modo oscuro, pero solo lo
// respetaban algunas piezas (ThemedView/ThemedText, el encabezado de
// navegación): con el teléfono en modo oscuro quedaban cajas negras sobre las
// tarjetas blancas, por ejemplo en los campos del login. Hasta que haya un
// diseño oscuro de verdad, siempre devolvemos 'light'.
export function useColorScheme(): 'light' {
  return 'light';
}
