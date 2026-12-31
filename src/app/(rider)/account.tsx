import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card, GhostButton, PrimaryButton, Subtitle, Title } from '@/components/ui';
import { Pari, Spacing } from '@/constants/theme';
import { useSession } from '@/context/session-context';

export default function RiderAccountScreen() {
  const { session, setRole, signOut } = useSession();

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.content}>
        <Title>Account</Title>
        <Subtitle>Signed in as a rider.</Subtitle>
        <Card style={styles.card}>
          <Text style={styles.name}>{session?.name}</Text>
          <Text style={styles.meta}>{session?.phone}</Text>
        </Card>
        <PrimaryButton
          label="Switch to Drive"
          onPress={async () => {
            await setRole('driver');
            router.replace('/(driver)/home');
          }}
        />
        <GhostButton
          label="Sign out"
          onPress={async () => {
            await signOut();
            router.replace('/');
          }}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Pari.cream },
  content: { padding: Spacing.lg, gap: Spacing.md },
  card: { gap: 4 },
  name: { color: Pari.ink, fontSize: 20, fontWeight: '800' },
  meta: { color: Pari.muted },
});
