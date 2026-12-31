import { ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';

import { Pari, Radius, Spacing } from '@/constants/theme';
import { tapHaptic } from '@/lib/haptics';

export function Screen({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[styles.screen, style]}>{children}</View>;
}

export function Title({ children }: { children: ReactNode }) {
  return <Text style={styles.title}>{children}</Text>;
}

export function Subtitle({ children }: { children: ReactNode }) {
  return <Text style={styles.subtitle}>{children}</Text>;
}

export function Body({ children }: { children: ReactNode }) {
  return <Text style={styles.body}>{children}</Text>;
}

export function PrimaryButton({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={async () => {
        await tapHaptic();
        onPress();
      }}
      style={({ pressed }) => [
        styles.primary,
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
      ]}>
      <Text style={styles.primaryLabel}>{label}</Text>
    </Pressable>
  );
}

export function GhostButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={async () => {
        await tapHaptic();
        onPress();
      }}
      style={({ pressed }) => [styles.ghost, pressed && styles.pressed]}>
      <Text style={styles.ghostLabel}>{label}</Text>
    </Pressable>
  );
}

export function Field(props: TextInputProps) {
  return (
    <TextInput
      placeholderTextColor={Pari.muted}
      {...props}
      style={[styles.field, props.style]}
    />
  );
}

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Pari.cream,
  },
  title: {
    color: Pari.ink,
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  subtitle: {
    color: Pari.muted,
    fontSize: 16,
    lineHeight: 22,
  },
  body: {
    color: Pari.ink,
    fontSize: 16,
    lineHeight: 22,
  },
  primary: {
    backgroundColor: Pari.coral,
    borderRadius: Radius.pill,
    minHeight: 54,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
  },
  primaryLabel: {
    color: Pari.paper,
    fontSize: 17,
    fontWeight: '700',
  },
  ghost: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ghostLabel: {
    color: Pari.teal,
    fontSize: 16,
    fontWeight: '700',
  },
  disabled: {
    opacity: 0.45,
  },
  pressed: {
    transform: [{ scale: 0.98 }],
  },
  field: {
    backgroundColor: Pari.paper,
    borderColor: Pari.line,
    borderWidth: 1,
    borderRadius: Radius.md,
    minHeight: 52,
    paddingHorizontal: Spacing.md,
    color: Pari.ink,
    fontSize: 16,
  },
  card: {
    backgroundColor: Pari.paper,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Pari.line,
  },
});
