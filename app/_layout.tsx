import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Platform } from 'react-native';
import 'react-native-reanimated';
import {
  useFonts,
  Nunito_400Regular,
  Nunito_500Medium,
  Nunito_600SemiBold,
  Nunito_700Bold,
} from '@expo-google-fonts/nunito';

import { AppProvider } from '@/contexts/AppContext';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {

  // Tipografía de marca (Nunito). Hasta que carga, no renderizamos nada —
  // evita el "flash" de letra del sistema. En dispositivos reales tarda
  // milisegundos porque los archivos van empaquetados en la app.
  const [fontsLoaded] = useFonts({
    Nunito_400Regular,
    Nunito_500Medium,
    Nunito_600SemiBold,
    Nunito_700Bold,
  });

  // En nativo esperamos las fuentes (evita el "flash" de letra del sistema).
  // En web NO bloqueamos: el servidor nunca "carga" fuentes y dejaría el HTML
  // vacío; el navegador muestra la letra del sistema un instante y cambia.
  if (!fontsLoaded && Platform.OS !== 'web') {
    return null;
  }

  return (
    <AppProvider>
      <ThemeProvider value={DefaultTheme}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
          <Stack.Screen name="login" options={{ title: 'Ingresar' }} />
          <Stack.Screen name="recuperar" options={{ title: 'Recuperar contraseña' }} />
          <Stack.Screen name="signup" options={{ title: 'Crear cuenta' }} />
          <Stack.Screen name="admin" options={{ title: 'Mi comercio' }} />
        </Stack>
        <StatusBar style="auto" />
      </ThemeProvider>
    </AppProvider>
  );
}
