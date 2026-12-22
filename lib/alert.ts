// Avisos que funcionan también en el navegador.
//
// Alert.alert de react-native-web es una función vacía: en la versión web no
// mostraba nada y tampoco ejecutaba los botones, así que no se veían los
// errores ni se podía cerrar sesión o borrar un precio. Usar siempre showAlert
// en lugar de Alert.alert.

import { Alert, Platform, type AlertButton } from 'react-native';

export function showAlert(title: string, message?: string, buttons?: AlertButton[]): void {
  if (Platform.OS !== 'web') {
    Alert.alert(title, message, buttons);
    return;
  }

  const text = message ? `${title}\n\n${message}` : title;
  const cancel = buttons?.find((b) => b.style === 'cancel');
  const action = buttons?.find((b) => b.style !== 'cancel');

  if (cancel && action) {
    const accepted = window.confirm(text);
    (accepted ? action : cancel).onPress?.();
  } else {
    window.alert(text);
    action?.onPress?.();
  }
}
