// El mapa (Leaflet) dentro de un iframe. Versión navegador: react-native-webview
// no existe en web. Metro elige este archivo por la extensión .web.tsx.

import React, { useEffect, useImperativeHandle, useRef } from 'react';

import type { LeafletViewProps } from '@/components/leaflet-view';

type MapWindow = Window & { PAT?: Record<string, (...args: unknown[]) => void> };

export function LeafletView({ ref, html, onMessage }: LeafletViewProps) {
  const frameRef = useRef<HTMLIFrameElement>(null);

  useImperativeHandle(ref, () => ({
    call: (method, ...args) => {
      const frame = frameRef.current?.contentWindow as MapWindow | null | undefined;
      frame?.PAT?.[method]?.(...args);
    },
  }));

  useEffect(() => {
    const listener = (event: MessageEvent) => {
      // Solo mensajes de nuestro propio iframe
      if (event.source !== frameRef.current?.contentWindow) return;
      try {
        onMessage(JSON.parse(event.data));
      } catch {
        // mensaje no reconocido: lo ignoramos
      }
    };
    window.addEventListener('message', listener);
    return () => window.removeEventListener('message', listener);
  }, [onMessage]);

  return (
    <iframe
      ref={frameRef}
      srcDoc={html}
      title="Mapa de comercios"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
    />
  );
}
