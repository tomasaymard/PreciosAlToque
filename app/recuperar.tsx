// "Olvidé mi contraseña", en dos pasos: pedir el código por mail y usarlo para
// elegir una contraseña nueva.
//
// Es un código y no un link porque así funciona igual en la web y en la app, y
// porque algunos antivirus abren los links de los mails y los dejan usados.

import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useApp } from '@/contexts/AppContext';
import { showAlert } from '@/lib/alert';
import { Brand, Type, Radius } from '@/constants/theme';

// Supabase no manda otro código a la misma cuenta antes de un minuto.
const RESEND_SECONDS = 60;

export default function RecoverPasswordScreen() {
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [waitSeconds, setWaitSeconds] = useState(0);
  const { requestPasswordReset, resetPassword } = useApp();

  useEffect(() => {
    if (waitSeconds <= 0) return;
    const timer = setTimeout(() => setWaitSeconds(waitSeconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [waitSeconds]);

  const hasValidEmail = () => {
    if (/^\S+@\S+\.\S+$/.test(email.trim())) return true;
    showAlert('Atención', 'Escribí el email con el que creaste tu cuenta.');
    return false;
  };

  const handleSendCode = async () => {
    if (isLoading || waitSeconds > 0 || !hasValidEmail()) return;

    setIsLoading(true);
    try {
      const { error } = await requestPasswordReset(email.trim());
      if (error) {
        showAlert('No pudimos enviar el código', error);
        return;
      }
      setWaitSeconds(RESEND_SECONDS);
      setStep('code');
    } catch {
      showAlert('Error', 'Ocurrió un error inesperado. Probá de nuevo.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSavePassword = async () => {
    if (isLoading) return;
    if (code.length < 6) {
      showAlert('Atención', 'Escribí el código completo que te llegó por mail.');
      return;
    }
    if (password.length < 6) {
      showAlert('Atención', 'La contraseña tiene que tener al menos 6 caracteres.');
      return;
    }

    setIsLoading(true);
    try {
      const { error } = await resetPassword(email.trim(), code, password);
      if (error) {
        showAlert('No pudimos cambiar la contraseña', error);
        return;
      }
      showAlert('Listo', 'Tu contraseña cambió y ya ingresaste a tu cuenta.');
      router.replace('/mi-negocio');
    } catch {
      showAlert('Error', 'Ocurrió un error inesperado. Probá de nuevo.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <ThemedView style={styles.card}>
        <ThemedText style={styles.title}>Recuperar contraseña</ThemedText>

        {step === 'email' ? (
          <>
            <ThemedText style={styles.help}>
              Escribí el email de tu cuenta y te mandamos un código para elegir una contraseña nueva.
            </ThemedText>

            <ThemedText style={styles.label}>Email</ThemedText>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="tu@email.com"
              placeholderTextColor={Brand.textMuted}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              autoComplete="email"
              returnKeyType="send"
              onSubmitEditing={handleSendCode}
              editable={!isLoading}
            />

            <TouchableOpacity
              style={[styles.button, (isLoading || waitSeconds > 0) && styles.buttonDisabled]}
              onPress={handleSendCode}
              disabled={isLoading || waitSeconds > 0}
            >
              <ThemedText style={styles.buttonText}>
                {isLoading
                  ? 'Enviando...'
                  : waitSeconds > 0
                    ? `Podés pedir otro en ${waitSeconds} s`
                    : 'Enviarme el código'}
              </ThemedText>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.link}
              onPress={() => hasValidEmail() && setStep('code')}
              disabled={isLoading}
            >
              <ThemedText style={styles.linkText}>Ya tengo un código</ThemedText>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <ThemedText style={styles.help}>
              Si {email.trim()} tiene una cuenta, te va a llegar un mail con un código. Puede tardar
              unos minutos: fijate también en Spam.
            </ThemedText>

            <ThemedText style={styles.label}>Código</ThemedText>
            <TextInput
              style={[styles.input, styles.codeInput]}
              value={code}
              onChangeText={(text) => setCode(text.replace(/\D/g, ''))}
              placeholder="123456"
              placeholderTextColor={Brand.textMuted}
              keyboardType="number-pad"
              autoComplete="one-time-code"
              textContentType="oneTimeCode"
              editable={!isLoading}
            />

            <ThemedText style={styles.label}>Contraseña nueva (mínimo 6 caracteres)</ThemedText>
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="Elegí una contraseña"
              placeholderTextColor={Brand.textMuted}
              secureTextEntry
              autoCapitalize="none"
              autoComplete="new-password"
              returnKeyType="go"
              onSubmitEditing={handleSavePassword}
              editable={!isLoading}
            />

            <TouchableOpacity
              style={[styles.button, isLoading && styles.buttonDisabled]}
              onPress={handleSavePassword}
              disabled={isLoading}
            >
              <ThemedText style={styles.buttonText}>
                {isLoading ? 'Un momento...' : 'Guardar e ingresar'}
              </ThemedText>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.link}
              onPress={handleSendCode}
              disabled={isLoading || waitSeconds > 0}
            >
              <ThemedText style={[styles.linkText, waitSeconds > 0 && styles.linkTextDisabled]}>
                {waitSeconds > 0 ? `Pedir otro código en ${waitSeconds} s` : 'Pedir otro código'}
              </ThemedText>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.link}
              onPress={() => {
                setCode('');
                setWaitSeconds(0);
                setStep('email');
              }}
              disabled={isLoading}
            >
              <ThemedText style={styles.linkText}>Usar otro email</ThemedText>
            </TouchableOpacity>
          </>
        )}
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Brand.background,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  card: {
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
    marginBottom: 12,
  },
  help: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: Type.regular,
    color: Brand.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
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
    marginBottom: 20,
  },
  codeInput: {
    fontSize: 22,
    letterSpacing: 4,
    textAlign: 'center',
  },
  button: {
    backgroundColor: Brand.primary,
    padding: 14,
    borderRadius: Radius.md,
    alignItems: 'center',
    marginTop: 4,
  },
  buttonDisabled: {
    backgroundColor: Brand.textMuted,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontFamily: Type.semibold,
  },
  link: {
    marginTop: 10,
    alignItems: 'center',
    paddingVertical: 8,
  },
  linkText: {
    color: Brand.primary,
    fontSize: 14,
    fontFamily: Type.semibold,
    textDecorationLine: 'underline',
  },
  linkTextDisabled: {
    color: Brand.textMuted,
    textDecorationLine: 'none',
  },
});
