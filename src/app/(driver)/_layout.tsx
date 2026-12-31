import { Redirect, Tabs } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';

import { Pari } from '@/constants/theme';
import { useSession } from '@/context/session-context';
import { useTrips } from '@/context/trip-context';

export default function DriverLayout() {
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
  if (session.role !== 'driver') {
    return <Redirect href="/(rider)/home" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Pari.teal,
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
      <Tabs.Screen name="home" options={{ title: 'Drive' }} />
      <Tabs.Screen name="trips" options={{ title: 'Trips' }} />
      <Tabs.Screen name="account" options={{ title: 'Account' }} />
    </Tabs>
  );
}
