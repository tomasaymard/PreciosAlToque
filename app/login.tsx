import React, { useCallback, useState } from 'react';
import { StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { router, useFocusEffect, Link } from 'expo-router';
import { useApp } from '@/contexts/AppContext';
import { showAlert } from '@/lib/alert';
import { Brand, Type, Radius } from '@/constants/theme';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { session, loading, myBusiness, signIn } = useApp();

  // Solo cuando esta pantalla está a la vista: queda montada debajo del
  // registro, y si reaccionara desde ahí interrumpiría el alta del comercio.
  const hasBusiness = !!myBusiness;
  useFocusEffect(
    useCallback(() => {
      if (session && !loading) {
        router.replace(hasBusiness ? '/admin' : '/mi-negocio');
      }
    }, [session, loading, hasBusiness])
  );

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      showAlert('Atención', 'Por favor completá todos los campos.');
      return;
    }

    setIsLoading(true);
    try {
      const { error } = await signIn(email.trim(), password);
      if (error) {
        showAlert('Error al ingresar', error);
      }
      // Si fue exitoso, el efecto de arriba redirige cuando session cambie
    } catch {
      showAlert('Error', 'Ocurrió un error inesperado. Probá de nuevo.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.loginContainer}>
        <ThemedText style={styles.title}>Ingresar a tu cuenta</ThemedText>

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
          <ThemedText style={styles.label}>Contraseña</ThemedText>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="Ingresá tu contraseña"
            placeholderTextColor={Brand.textMuted}
            secureTextEntry
            autoComplete="password"
            returnKeyType="go"
            onSubmitEditing={handleLogin}
            editable={!isLoading}
          />
        </ThemedView>

        <TouchableOpacity
          style={[styles.loginButton, isLoading && styles.loginButtonDisabled]}
          onPress={handleLogin}
          disabled={isLoading}
        >
          <ThemedText style={styles.loginButtonText}>
            {isLoading ? 'Ingresando...' : 'Ingresar'}
          </ThemedText>
        </TouchableOpacity>

        <Link href="/recuperar" asChild>
          <TouchableOpacity style={styles.signupLink}>
            <ThemedText style={styles.signupLinkText}>¿Olvidaste tu contraseña?</ThemedText>
          </TouchableOpacity>
        </Link>

        <Link href="/signup" asChild>
          <TouchableOpacity style={styles.signupLink}>
            <ThemedText style={styles.signupLinkText}>
              ¿No tenés cuenta? Creá una gratis
            </ThemedText>
          </TouchableOpacity>
        </Link>
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Brand.background,
    justifyContent: 'center',
    padding: 20,
  },
  loginContainer: {
    backgroundColor: Brand.surface,
    padding: 32,
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Brand.border,
  },
  title: {
    fontSize: 20,
    fontFamily: Type.bold,
    color: Brand.textPrimary,
    textAlign: 'center',
    marginBottom: 30,
  },
  formGroup: {
    marginBottom: 20,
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
  loginButton: {
    backgroundColor: Brand.primary,
    padding: 14,
    borderRadius: Radius.md,
    alignItems: 'center',
    marginTop: 10,
  },
  loginButtonDisabled: {
    backgroundColor: Brand.textMuted,
  },
  loginButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontFamily: Type.semibold,
  },
  signupLink: {
    marginTop: 12,
    alignItems: 'center',
    paddingVertical: 8,
  },
  signupLinkText: {
    color: Brand.primary,
    fontSize: 14,
    fontFamily: Type.semibold,
    textDecorationLine: 'underline',
  },
});
