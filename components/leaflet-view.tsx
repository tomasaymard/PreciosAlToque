// El mapa (Leaflet) dentro de un WebView. Versión Android/iOS.
// La del navegador está en leaflet-view.web.tsx y se usa exactamente igual.

import React, { useImperativeHandle, useRef, type Ref } from 'react';
import { StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';

import type { MapMessage } from '@/lib/leaflet-map';

export interface LeafletHandle {
  /** Llama a una de las funciones window.PAT.* del mapa */
  call: (method: string, ...args: unknown[]) => void;
}

export interface LeafletViewProps {
  ref?: Ref<LeafletHandle>;
  /** Tiene que ser siempre el mismo texto: si cambia, el mapa recarga entero */
  html: string;
  onMessage: (message: MapMessage) => void;
}

export function LeafletView({ ref, html, onMessage }: LeafletViewProps) {
  const webRef = useRef<WebView>(null);

  useImperativeHandle(ref, () => ({
    call: (method, ...args) => {
      const list = args.map((a) => JSON.stringify(a)).join(', ');
      // El `true;` final evita un warning de react-native-webview en iOS.
      webRef.current?.injectJavaScript(`window.PAT.${method}(${list}); true;`);
    },
  }));

  return (
    <WebView
      ref={webRef}
      style={StyleSheet.absoluteFill}
      originWhitelist={['*']}
      // baseUrl le da al HTML un origen https real. Sin esto, en Android el
      // WebView puede bloquear la descarga de Leaflet desde el CDN.
      source={{ html, baseUrl: 'https://tile.openstreetmap.org/' }}
      onMessage={(event) => {
        try {
          onMessage(JSON.parse(event.nativeEvent.data));
        } catch {
          // mensaje no reconocido: lo ignoramos
        }
      }}
      onError={() => onMessage({ type: 'error' })}
      javaScriptEnabled
      domStorageEnabled
      scrollEnabled={false}
      bounces={false}
      setSupportMultipleWindows={false}
      androidLayerType="hardware"
    />
  );
}
