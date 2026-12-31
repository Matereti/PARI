import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { Pari } from '@/constants/theme';
import { BookingProvider } from '@/context/booking-context';
import { SessionProvider, useSession } from '@/context/session-context';
import { TripProvider } from '@/context/trip-context';

SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const { ready } = useSession();

  useEffect(() => {
    if (ready) {
      SplashScreen.hideAsync();
    }
  }, [ready]);

  if (!ready) {
    return (
      <View style={styles.loading}>
        <Text style={styles.brand}>PARI</Text>
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShadowVisible: false,
        headerStyle: { backgroundColor: Pari.cream },
        headerTintColor: Pari.ink,
        contentStyle: { backgroundColor: Pari.cream },
      }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="sign-in" options={{ title: 'Sign in' }} />
      <Stack.Screen name="(rider)" options={{ headerShown: false }} />
      <Stack.Screen name="(driver)" options={{ headerShown: false }} />
      <Stack.Screen name="search" options={{ title: 'Plan a ride' }} />
      <Stack.Screen name="choose-ride" options={{ title: 'Choose a ride' }} />
      <Stack.Screen name="trip" options={{ title: 'Your trip', headerBackVisible: false }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SessionProvider>
        <BookingProvider>
          <TripProvider>
            <StatusBar style="dark" />
            <RootNavigator />
          </TripProvider>
        </BookingProvider>
      </SessionProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Pari.coral,
  },
  brand: {
    color: Pari.paper,
    fontSize: 42,
    fontWeight: '800',
    letterSpacing: 6,
  },
});
