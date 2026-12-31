import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Field, PrimaryButton, Subtitle, Title } from '@/components/ui';
import { Pari, Radius, Spacing } from '@/constants/theme';
import { useSession } from '@/context/session-context';
import { Role } from '@/lib/types';

const DEMO_CODE = '123456';

export default function SignInScreen() {
  const { signIn } = useSession();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [role, setRole] = useState<Role>('rider');
  const [error, setError] = useState('');

  const canSubmit = name.trim().length > 1 && phone.trim().length >= 9 && code.trim() === DEMO_CODE;

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <View style={styles.content}>
        <Title>Welcome to PARI</Title>
        <Subtitle>This prototype uses a mock login. Verification code: {DEMO_CODE}.</Subtitle>

        <Field placeholder="Your name" value={name} onChangeText={setName} autoCapitalize="words" />
        <Field
          placeholder="Phone number"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
        />
        <Field
          placeholder="Verification code"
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

        <PrimaryButton
          label="Continue"
          disabled={!canSubmit}
          onPress={async () => {
            if (!canSubmit) {
              setError('Enter your name, phone, and the demo code 123456.');
              return;
            }
            await signIn({ name: name.trim(), phone: phone.trim(), role });
            router.replace(role === 'rider' ? '/(rider)/home' : '/(driver)/home');
          }}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Pari.cream },
  content: {
    flex: 1,
    padding: Spacing.lg,
    gap: Spacing.md,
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
  },
});
