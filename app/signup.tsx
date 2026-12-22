// Pantalla de registro. Dos tipos de cuenta:
// - Cliente: solo email + password. Sirve para puntuar comercios y (a futuro)
//   encargar productos.
// - Comercio: además pide nombre, dirección y ubicación, y crea el business.

import React, { useState } from 'react';
import { StyleSheet, TextInput, TouchableOpacity, ScrollView, View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { router, useLocalSearchParams } from 'expo-router';
import { useApp } from '@/contexts/AppContext';
import { BusinessFields, EMPTY_BUSINESS } from '@/components/business-fields';
import { showAlert } from '@/lib/alert';
import { Brand, Type, Radius } from '@/constants/theme';

type AccountType = 'client' | 'merchant';

export default function SignupScreen() {
  // Los botones que dicen "comercio" abren /signup?tipo=comercio para que la
  // cuenta de comercio ya venga marcada. Antes siempre arrancaba en "vecino" y
  // un comerciante apurado terminaba creando una cuenta que no carga precios.
  const { tipo } = useLocalSearchParams<{ tipo?: string }>();
  const [accountType, setAccountType] = useState<AccountType>(
    tipo === 'comercio' ? 'merchant' : 'client'
  );
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [business, setBusiness] = useState(EMPTY_BUSINESS);
  const [isLoading, setIsLoading] = useState(false);
  const { signUp, signUpClient } = useApp();

  const handleSignup = async () => {
    if (!email.trim() || !password.trim()) {
      showAlert('Atención', 'Email y contraseña son obligatorios.');
      return;
    }
    if (password.length < 6) {
      showAlert('Atención', 'La contraseña tiene que tener al menos 6 caracteres.');
      return;
    }
    if (accountType === 'merchant' && !business.name.trim()) {
      showAlert('Atención', 'El nombre del comercio es obligatorio.');
      return;
    }

    setIsLoading(true);
    try {
      const result =
        accountType === 'merchant'
          ? await signUp(email.trim(), password, business)
          : await signUpClient(email.trim(), password);

      if (result.error) {
        showAlert('No se pudo registrar', result.error);
        return;
      }

      if (result.needsEmailConfirmation) {
        showAlert(
          'Confirmá tu email',
          'Te enviamos un email para verificar tu cuenta. Hacé clic en el link y después volvé a ingresar.',
          [{ text: 'OK', onPress: () => router.replace('/login') }]
        );
        return;
      }

      if (accountType === 'merchant') {
        showAlert('¡Bienvenido!', 'Tu comercio fue registrado. Ya podés cargar precios.', [
          { text: 'OK', onPress: () => router.replace('/admin') },
        ]);
      } else {
        showAlert('¡Listo!', 'Tu cuenta está creada. Ya podés puntuar comercios.', [
          { text: 'OK', onPress: () => router.replace('/(tabs)') },
        ]);
      }
    } catch {
      showAlert('Error', 'Ocurrió un error inesperado. Probá de nuevo.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
      <ThemedView style={styles.signupContainer}>
        <ThemedText style={styles.title}>Crear cuenta</ThemedText>

        {/* Selector de tipo de cuenta */}
        <View style={styles.typeRow}>
          <TouchableOpacity
            style={[styles.typeOption, accountType === 'client' && styles.typeOptionActive]}
            onPress={() => setAccountType('client')}
            disabled={isLoading}
          >
            <Ionicons
              name="person-outline"
              size={20}
              color={accountType === 'client' ? Brand.primary : Brand.textMuted}
            />
            <Text style={[styles.typeText, accountType === 'client' && styles.typeTextActive]}>
              Soy vecino
            </Text>
            <Text style={styles.typeHint}>Busco y puntúo precios</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.typeOption, accountType === 'merchant' && styles.typeOptionActive]}
            onPress={() => setAccountType('merchant')}
            disabled={isLoading}
          >
            <Ionicons
              name="storefront-outline"
              size={20}
              color={accountType === 'merchant' ? Brand.primary : Brand.textMuted}
            />
            <Text style={[styles.typeText, accountType === 'merchant' && styles.typeTextActive]}>
              Tengo un comercio
            </Text>
            <Text style={styles.typeHint}>Cargo mis precios</Text>
          </TouchableOpacity>
        </View>

        <ThemedView style={styles.formGroup}>
          <ThemedText style={styles.label}>Email</ThemedText>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="tu@email.com"
            placeholderTextColor={Brand.textMuted}
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
            editable={!isLoading}
          />
        </ThemedView>

        <ThemedView style={styles.formGroup}>
          <ThemedText style={styles.label}>Contraseña (mínimo 6 caracteres)</ThemedText>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="Elegí una contraseña"
            placeholderTextColor={Brand.textMuted}
            secureTextEntry
            autoComplete="new-password"
            editable={!isLoading}
          />
        </ThemedView>

        {accountType === 'merchant' && (
          <BusinessFields value={business} onChange={setBusiness} disabled={isLoading} />
        )}

        <TouchableOpacity
          style={[styles.signupButton, isLoading && styles.signupButtonDisabled]}
          onPress={handleSignup}
          disabled={isLoading}
        >
          <ThemedText style={styles.signupButtonText}>
            {isLoading ? 'Registrando...' : 'Crear cuenta'}
          </ThemedText>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.backLink}
          onPress={() => router.replace('/login')}
        >
          <ThemedText style={styles.backLinkText}>Ya tengo cuenta: ingresar</ThemedText>
        </TouchableOpacity>
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Brand.background,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  signupContainer: {
    backgroundColor: Brand.surface,
    padding: 28,
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Brand.border,
  },
  title: {
    fontSize: 22,
    fontFamily: Type.bold,
    color: Brand.textPrimary,
    textAlign: 'center',
    marginBottom: 20,
  },
  typeRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 24,
  },
  typeOption: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: Brand.border,
    gap: 4,
  },
  typeOptionActive: {
    borderColor: Brand.primary,
    backgroundColor: Brand.primaryFaint,
  },
  typeText: {
    fontFamily: Type.semibold,
    fontSize: 13.5,
    color: Brand.textSecondary,
    textAlign: 'center',
  },
  typeTextActive: {
    color: Brand.primaryDark,
  },
  typeHint: {
    fontFamily: Type.regular,
    fontSize: 11,
    color: Brand.textMuted,
    textAlign: 'center',
  },
  formGroup: {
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
  signupButton: {
    backgroundColor: Brand.primary,
    padding: 14,
    borderRadius: Radius.md,
    alignItems: 'center',
    marginTop: 10,
  },
  signupButtonDisabled: {
    backgroundColor: Brand.textMuted,
  },
  signupButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontFamily: Type.semibold,
  },
  backLink: {
    marginTop: 20,
    alignItems: 'center',
    paddingVertical: 10,
  },
  backLinkText: {
    color: Brand.primary,
    fontSize: 14,
    fontFamily: Type.semibold,
  },
});
