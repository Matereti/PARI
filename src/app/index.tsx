import { LinearGradient } from 'expo-linear-gradient';
import { Redirect, router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/ui';
import { Pari, Spacing } from '@/constants/theme';
import { useSession } from '@/context/session-context';

export default function WelcomeScreen() {
  const { session } = useSession();

  if (session?.role === 'rider') {
    return <Redirect href="/(rider)/home" />;
  }
  if (session?.role === 'driver') {
    return <Redirect href="/(driver)/home" />;
  }

  return (
    <LinearGradient colors={[Pari.coral, '#F08A62', Pari.cream]} style={styles.flex}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.hero}>
          <Text style={styles.kicker}>FIJI RIDES</Text>
          <Text style={styles.brand}>PARI</Text>
          <Text style={styles.tagline}>A calmer way to get across Suva.</Text>
        </View>
        <View style={styles.panel}>
          <Text style={styles.panelTitle}>Request a ride or earn on your schedule.</Text>
          <Text style={styles.panelCopy}>
            PARI is an original prototype with its own look, ride names, and flows.
          </Text>
          <PrimaryButton label="Get started" onPress={() => router.push('/sign-in')} />
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safe: {
    flex: 1,
    justifyContent: 'space-between',
    padding: Spacing.lg,
  },
  hero: {
    paddingTop: Spacing.xl,
    gap: Spacing.sm,
  },
  kicker: {
    color: Pari.paper,
    letterSpacing: 3,
    fontWeight: '700',
    fontSize: 13,
  },
  brand: {
    color: Pari.paper,
    fontSize: 72,
    fontWeight: '800',
    letterSpacing: 6,
  },
  tagline: {
    color: Pari.paper,
    fontSize: 20,
    maxWidth: 260,
    lineHeight: 28,
  },
  panel: {
    backgroundColor: Pari.paper,
    borderRadius: 28,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  panelTitle: {
    color: Pari.ink,
    fontSize: 22,
    fontWeight: '800',
  },
  panelCopy: {
    color: Pari.muted,
    fontSize: 15,
    lineHeight: 22,
  },
});
