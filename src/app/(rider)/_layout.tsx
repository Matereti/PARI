import { Redirect, Tabs } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';

import { Pari } from '@/constants/theme';
import { useSession } from '@/context/session-context';
import { useTrips } from '@/context/trip-context';

export default function RiderLayout() {
  const { session } = useSession();
  const { connect } = useTrips();

  useEffect(() => {
    if (session) {
      connect(session);
    }
  }, [session, connect]);

  if (!session) {
    return <Redirect href="/" />;
  }
  if (session.role !== 'rider') {
    return <Redirect href="/(driver)/home" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Pari.coral,
        tabBarInactiveTintColor: Pari.muted,
        tabBarIcon: ({ color }) => (
          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color }} />
        ),
        tabBarLabelStyle: { fontSize: 12, fontWeight: '700' },
        tabBarStyle: {
          backgroundColor: Pari.paper,
          borderTopColor: Pari.line,
          height: 72,
          paddingBottom: 12,
          paddingTop: 8,
        },
      }}>
      <Tabs.Screen name="home" options={{ title: 'Home' }} />
      <Tabs.Screen name="activity" options={{ title: 'Activity' }} />
      <Tabs.Screen name="account" options={{ title: 'Account' }} />
    </Tabs>
  );
}
