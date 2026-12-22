// Variante web del home: el mapa arriba y la lista "Cerca tuyo" abajo. Metro
// elige este archivo automáticamente cuando compila para web (extensión .web.tsx).

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

import { useApp, Business } from '@/contexts/AppContext';
import { Brand, Type, Radius, Spacing } from '@/constants/theme';
import { LeafletView, type LeafletHandle } from '@/components/leaflet-view';
import { StarRating } from '@/components/star-rating';
import { showAlert } from '@/lib/alert';
import { distanceInMeters, formatDistance } from '@/lib/geo';
import { buildMapHtml, DEFAULT_CENTER, type MapMessage } from '@/lib/leaflet-map';
import { formatPrice } from '@/lib/price';

// Se arma una sola vez: si el texto cambiara, el mapa recargaría entero.
const MAP_HTML = buildMapHtml(DEFAULT_CENTER);

export default function MapHomeScreenWeb() {
  const {
    businesses,
    prices,
    userLocation,
    requestLocation,
    loading,
    loadError,
    session,
    getBusinessRating,
    rateBusiness,
    isMyBusiness,
  } = useApp();
  const mapRef = useRef<LeafletHandle>(null);
  const fittedFor = useRef<string | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState(false);
  const [selected, setSelected] = useState<Business | null>(null);

  const nearby = useMemo(() => {
    const withDistance = businesses.map((b) => ({
      business: b,
      distance:
        userLocation && b.lat != null && b.lon != null
          ? distanceInMeters(userLocation, { lat: b.lat, lon: b.lon })
          : null,
    }));
    return withDistance.sort((a, b) => {
      if (a.distance == null && b.distance == null) return 0;
      if (a.distance == null) return 1;
      if (b.distance == null) return -1;
      return a.distance - b.distance;
    });
  }, [businesses, userLocation]);

  const selectedPrices = useMemo(
    () => (selected ? prices.filter((p) => p.business_id === selected.id) : []),
    [selected, prices]
  );

  const select = useCallback(
    (business: Business | null) => {
      setSelected(business);
      mapRef.current?.call('setSelected', business?.id ?? null);
      if (business?.lat != null && business.lon != null) {
        mapRef.current?.call('centerOn', business.lat, business.lon, 16);
      }
    },
    []
  );

  const handleMessage = useCallback(
    (msg: MapMessage) => {
      if (msg.type === 'ready') setMapReady(true);
      else if (msg.type === 'error') setMapError(true);
      else if (msg.type === 'mapPress') select(null);
      else if (msg.type === 'markerPress') select(businesses.find((b) => b.id === msg.id) ?? null);
    },
    [businesses, select]
  );

  useEffect(() => {
    if (!mapReady) return;
    const pins = businesses
      .filter((b) => b.lat != null && b.lon != null)
      .map((b) => ({ id: b.id, lat: b.lat, lon: b.lon, name: b.name }));
    mapRef.current?.call('setMarkers', pins);
    if (userLocation) {
      mapRef.current?.call('setUserLocation', userLocation.lat, userLocation.lon);
    }

    // Encuadramos al abrir y cuando aparece la ubicación, no en cada recarga de
    // datos: si no, el mapa se le movería a quien lo está mirando.
    const fitKey = userLocation ? 'con-ubicacion' : 'sin-ubicacion';
    if (pins.length > 0 && fittedFor.current !== fitKey) {
      fittedFor.current = fitKey;
      const near = nearby
        .filter((n) => n.distance != null)
        .slice(0, 5)
        .map((n) => ({ lat: n.business.lat, lon: n.business.lon }));
      mapRef.current?.call('fitTo', userLocation ? [userLocation, ...near] : pins);
    }
  }, [mapReady, businesses, nearby, userLocation]);

  const ratingProps = (businessId: string) => {
    const { average, count } = getBusinessRating(businessId);
    return { value: average, count };
  };

  const handleLocate = async () => {
    if (!(await requestLocation())) {
      showAlert(
        'Ubicación no disponible',
        'Permití el acceso a tu ubicación en el navegador para ver los comercios más cercanos.'
      );
    }
  };

  const handleRate = async (businessId: string, stars: number) => {
    if (!session) {
      showAlert('Necesitás una cuenta', 'Registrate como vecino (gratis) para puntuar comercios.', [
        { text: 'Ahora no', style: 'cancel' },
        { text: 'Crear cuenta', onPress: () => router.push('/signup') },
      ]);
      return;
    }
    try {
      await rateBusiness(businessId, stars);
    } catch (e: any) {
      showAlert('No se pudo puntuar', e?.message || 'Probá de nuevo.');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Precios al Toque</Text>
        <Text style={styles.headerSubtitle}>Comercios y precios de tu zona</Text>
      </View>

      <TouchableOpacity style={styles.searchBar} activeOpacity={0.8} onPress={() => router.push('/buscar')}>
        <Ionicons name="cart-outline" size={18} color={Brand.primary} />
        <Text style={styles.searchPlaceholder}>¿Qué producto buscás?</Text>
      </TouchableOpacity>

      {mapError ? (
        <View style={styles.mapNote}>
          <Ionicons name="cloud-offline-outline" size={16} color={Brand.accentDark} />
          <Text style={styles.mapNoteText}>
            No se pudo cargar el mapa. Abajo tenés la lista de comercios.
          </Text>
        </View>
      ) : (
        <View style={styles.map}>
          <LeafletView ref={mapRef} html={MAP_HTML} onMessage={handleMessage} />
        </View>
      )}

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{userLocation ? 'Cerca tuyo' : 'Comercios'}</Text>
        {!userLocation && (
          <TouchableOpacity style={styles.locateButton} onPress={handleLocate}>
            <Ionicons name="locate-outline" size={16} color={Brand.primary} />
            <Text style={styles.locateText}>Usar mi ubicación</Text>
          </TouchableOpacity>
        )}
      </View>
      {nearby.length === 0 && (
        <Text style={[styles.emptyText, styles.emptyList]}>
          {loading
            ? 'Cargando comercios...'
            : loadError
              ? 'No pudimos cargar los comercios. Revisá tu conexión y recargá la página.'
              : 'Todavía no hay comercios cargados.'}
        </Text>
      )}
      {nearby.map((item) => (
        <View key={item.business.id}>
          <TouchableOpacity
            style={styles.businessRow}
            onPress={() => select(selected?.id === item.business.id ? null : item.business)}
          >
            <View style={styles.businessIcon}>
              <Ionicons name="storefront-outline" size={17} color="#ffffff" />
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={styles.businessName}>{item.business.name}</Text>
              <Text style={styles.businessMeta}>
                {item.business.address || 'Sin dirección'}
                {item.distance != null ? ` · a ${formatDistance(item.distance)}` : ''}
              </Text>
              <StarRating {...ratingProps(item.business.id)} size={12} />
            </View>
            <Ionicons
              name={selected?.id === item.business.id ? 'chevron-up' : 'chevron-down'}
              size={16}
              color={Brand.textMuted}
            />
          </TouchableOpacity>
          {selected?.id === item.business.id && (
            <View style={styles.pricesBox}>
              {!isMyBusiness(item.business.id) && (
                <View style={styles.rateRow}>
                  <Text style={styles.businessMeta}>
                    {getBusinessRating(item.business.id).myStars ? 'Tu voto:' : 'Puntuá:'}
                  </Text>
                  <StarRating
                    value={getBusinessRating(item.business.id).myStars}
                    onRate={(stars) => handleRate(item.business.id, stars)}
                    size={18}
                  />
                </View>
              )}
              {selectedPrices.length > 0 ? (
                selectedPrices.map((p) => (
                  <View key={p.id} style={styles.priceRow}>
                    <Text style={styles.priceProduct}>{p.product_name}</Text>
                    <Text style={styles.priceValue}>
                      {formatPrice(p.price)} {p.unit}
                    </Text>
                  </View>
                ))
              ) : (
                <Text style={styles.emptyText}>Este comercio todavía no cargó precios.</Text>
              )}
            </View>
          )}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Brand.background,
  },
  header: {
    backgroundColor: Brand.primary,
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
  },
  headerTitle: {
    fontFamily: Type.bold,
    fontSize: 22,
    color: '#ffffff',
  },
  headerSubtitle: {
    fontFamily: Type.regular,
    fontSize: 13,
    color: Brand.primaryFaint,
    marginTop: 2,
  },
  searchBar: {
    margin: Spacing.lg,
    backgroundColor: Brand.surface,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderColor: Brand.primaryLight,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  searchPlaceholder: {
    fontFamily: Type.regular,
    fontSize: 14,
    color: Brand.textMuted,
  },
  map: {
    height: 320,
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Brand.border,
  },
  mapNote: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
    backgroundColor: Brand.accentFaint,
    borderRadius: Radius.md,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  mapNoteText: {
    fontFamily: Type.regular,
    fontSize: 12,
    color: Brand.accentDark,
    flex: 1,
  },
  sectionTitle: {
    fontFamily: Type.bold,
    fontSize: 16,
    color: Brand.textPrimary,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  locateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.xs,
  },
  locateText: {
    fontFamily: Type.semibold,
    fontSize: 13,
    color: Brand.primary,
  },
  rateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
  },
  emptyList: {
    marginHorizontal: Spacing.lg,
  },
  businessRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
  },
  businessIcon: {
    width: 34,
    height: 34,
    borderRadius: Radius.sm + 2,
    backgroundColor: Brand.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  businessName: {
    fontFamily: Type.semibold,
    fontSize: 13.5,
    color: Brand.textPrimary,
  },
  businessMeta: {
    fontFamily: Type.regular,
    fontSize: 11.5,
    color: Brand.textMuted,
  },
  pricesBox: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.sm,
    backgroundColor: Brand.surface,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Brand.border,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    paddingVertical: 6,
  },
  priceProduct: {
    fontFamily: Type.regular,
    fontSize: 13.5,
    color: Brand.textPrimary,
    textTransform: 'capitalize',
  },
  priceValue: {
    fontFamily: Type.bold,
    fontSize: 14.5,
    color: Brand.primaryDark,
  },
  emptyText: {
    fontFamily: Type.regular,
    fontSize: 12.5,
    color: Brand.textMuted,
    paddingVertical: Spacing.sm,
  },
});
