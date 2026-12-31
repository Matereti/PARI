import { router } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Field, GhostButton, PrimaryButton, Subtitle, Title } from '@/components/ui';
import { Pari, Radius, Spacing } from '@/constants/theme';
import { useSession } from '@/context/session-context';
import { Role } from '@/lib/types';

const DEMO_CODE = '123456';
const DEMO_PHONE = '7012345';

function digitsOnly(value: string) {
  return value.replace(/\D/g, '');
}

export default function SignInScreen() {
  const { signIn } = useSession();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [role, setRole] = useState<Role>('rider');
  const [error, setError] = useState('');

  const fillDemo = () => {
    setName('PARI Rider');
    setPhone(DEMO_PHONE);
    setCode(DEMO_CODE);
    setError('');
  };

  const submit = async () => {
    const trimmedName = name.trim();
    const phoneDigits = digitsOnly(phone);
    const trimmedCode = digitsOnly(code);

    if (trimmedName.length < 2) {
      setError('Enter your name.');
      return;
    }
    if (phoneDigits.length < 7) {
      setError('Enter a Fiji phone number with at least 7 digits, for example 7012345.');
      return;
    }
    if (trimmedCode !== DEMO_CODE) {
      setError('Use the demo verification code 123456. No SMS is sent.');
      return;
    }

    setError('');
    await signIn({ name: trimmedName, phone: phoneDigits, role });
    router.replace(role === 'rider' ? '/(rider)/home' : '/(driver)/home');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Title>Welcome to PARI</Title>
          <Subtitle>
            This prototype does not send an SMS. Use code {DEMO_CODE} after any name and a phone
            Fiji phone number with at least 7 digits.
          </Subtitle>

          <Field
            placeholder="Your name"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />
          <Field
            placeholder="Phone number, e.g. 7012345"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />
          <Field
            placeholder="Verification code 123456"
            value={code}
            onChangeText={setCode}
            keyboardType="number-pad"
          />

          <View style={styles.roles}>
            {(['rider', 'driver'] as Role[]).map((option) => {
              const selected = role === option;
              return (
                <Pressable
                  key={option}
                  onPress={() => setRole(option)}
                  style={[styles.role, selected && styles.roleSelected]}>
                  <Text style={[styles.roleLabel, selected && styles.roleLabelSelected]}>
                    {option === 'rider' ? 'Ride' : 'Drive'}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <PrimaryButton label="Continue" onPress={submit} />
          <GhostButton label="Fill demo login" onPress={fillDemo} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Pari.cream },
  flex: { flex: 1 },
  content: {
    padding: Spacing.lg,
    gap: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  roles: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  role: {
    flex: 1,
    minHeight: 48,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Pari.line,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Pari.paper,
  },
  roleSelected: {
    backgroundColor: Pari.tealSoft,
    borderColor: Pari.teal,
  },
  roleLabel: {
    color: Pari.muted,
    fontWeight: '700',
  },
  roleLabelSelected: {
    color: Pari.teal,
  },
  error: {
    color: Pari.danger,
    lineHeight: 20,
  },
});
