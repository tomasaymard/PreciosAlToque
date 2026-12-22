// Datos de un comercio nuevo: nombre, rubro, dirección y ubicación.
// Lo usan el registro (app/signup.tsx) y el panel, cuando la cuenta ya existe
// pero todavía no tiene comercio (app/admin.tsx).

import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useApp, type NewBusiness } from '@/contexts/AppContext';
import { showAlert } from '@/lib/alert';
import { CATEGORIES } from '@/lib/categories';
import { Brand, Type, Radius } from '@/constants/theme';

export const EMPTY_BUSINESS: NewBusiness = { name: '', address: '', coords: null, category: null };

interface BusinessFieldsProps {
  value: NewBusiness;
  onChange: (value: NewBusiness) => void;
  disabled?: boolean;
}

export function BusinessFields({ value, onChange, disabled = false }: BusinessFieldsProps) {
  const { requestLocation } = useApp();
  const [locating, setLocating] = useState(false);

  const captureLocation = async () => {
    setLocating(true);
    const coords = await requestLocation();
    setLocating(false);
    if (coords) {
      onChange({ ...value, coords });
    } else {
      showAlert(
        'No pudimos obtener tu ubicación',
        'Revisá que el GPS esté activado y que diste permiso de ubicación.'
      );
    }
  };

  return (
    <>
      <View style={styles.group}>
        <Text style={styles.label}>Nombre del comercio</Text>
        <TextInput
          style={styles.input}
          value={value.name}
          onChangeText={(name) => onChange({ ...value, name })}
          placeholder="Ej: Verdulería Don Pepe"
          placeholderTextColor={Brand.textMuted}
          maxLength={80}
          editable={!disabled}
        />
      </View>

      <View style={styles.group}>
        <Text style={styles.label}>Rubro</Text>
        <View style={styles.chips}>
          {CATEGORIES.map((c) => {
            const active = value.category === c.key;
            return (
              <TouchableOpacity
                key={c.key}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => onChange({ ...value, category: c.key })}
                disabled={disabled}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
              >
                <Ionicons
                  name={c.icon as any}
                  size={15}
                  color={active ? '#ffffff' : Brand.textSecondary}
                />
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{c.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={styles.group}>
        <Text style={styles.label}>Dirección (opcional)</Text>
        <TextInput
          style={styles.input}
          value={value.address}
          onChangeText={(address) => onChange({ ...value, address })}
          placeholder="Ej: Av. Corrientes 3000"
          placeholderTextColor={Brand.textMuted}
          maxLength={120}
          editable={!disabled}
        />
      </View>

      <View style={styles.group}>
        <Text style={styles.label}>Ubicación en el mapa</Text>
        <Text style={styles.hint}>
          Tocá el botón estando en tu comercio. Si ahora no estás ahí, dejalo para después: lo
          podés hacer desde tu panel.
        </Text>
        <TouchableOpacity
          style={styles.locationButton}
          onPress={captureLocation}
          disabled={locating || disabled}
        >
          <Text style={styles.locationButtonText}>
            {locating
              ? 'Obteniendo ubicación...'
              : value.coords
                ? '✓ Ubicación guardada (tocá para volver a tomarla)'
                : '📍 Usar mi ubicación actual'}
          </Text>
        </TouchableOpacity>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  group: {
    marginBottom: 18,
  },
  label: {
    fontSize: 14,
    fontFamily: Type.semibold,
    color: Brand.textSecondary,
    marginBottom: 5,
  },
  input: {
    borderWidth: 1.5,
    borderColor: Brand.border,
    borderRadius: Radius.md,
    padding: 12,
    fontSize: 16,
    fontFamily: Type.regular,
    color: Brand.textPrimary,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: Brand.border,
  },
  chipActive: {
    backgroundColor: Brand.primary,
    borderColor: Brand.primary,
  },
  chipText: {
    fontFamily: Type.regular,
    fontSize: 12.5,
    color: Brand.textSecondary,
  },
  chipTextActive: {
    fontFamily: Type.semibold,
    color: '#ffffff',
  },
  hint: {
    fontSize: 12,
    fontFamily: Type.regular,
    color: Brand.textSecondary,
    marginBottom: 8,
  },
  locationButton: {
    borderWidth: 1.5,
    borderColor: Brand.primary,
    borderRadius: Radius.md,
    padding: 12,
    alignItems: 'center',
    backgroundColor: Brand.primaryFaint,
  },
  locationButtonText: {
    fontSize: 14,
    fontFamily: Type.semibold,
    color: Brand.primaryDark,
    textAlign: 'center',
  },
});
