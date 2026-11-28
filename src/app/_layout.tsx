import { InstrumentSerif_400Regular } from '@expo-google-fonts/instrument-serif';
import { Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold, Manrope_800ExtraBold } from '@expo-google-fonts/manrope';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Text, View } from 'react-native';

import { AuthProvider, useAuth } from '@/lib/auth';
import { isConfigured } from '@/lib/supabase';
import { C, F } from '@/lib/theme';

SplashScreen.preventAutoHideAsync();

function SetupNeeded() {
  return (
    <View style={{ flex: 1, backgroundColor: C.ink, padding: 28, justifyContent: 'center', gap: 14 }}>
      <Text style={{ fontFamily: F.bold, fontSize: 12, letterSpacing: 1, color: C.gold }}>SETUP NEEDED</Text>
      <Text style={{ fontFamily: F.serif, fontSize: 34, color: C.cream }}>Connect your Supabase project</Text>
      <Text style={{ fontFamily: F.regular, fontSize: 15, lineHeight: 22, color: C.mutedOnDark }}>
        Copy .env.example to .env, add your project URL and publishable key, then restart the app. The README walks through it.
      </Text>
    </View>
  );
}

function RootStack() {
  const { ready, session, company } = useAuth();
  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);
  if (!isConfigured) return <SetupNeeded />;
  if (!ready) return <View style={{ flex: 1, backgroundColor: C.ink }} />;
  const signedIn = !!session;
  const hasCompany = !!company;
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.ground } }}>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="sign-in" />
      </Stack.Protected>
      <Stack.Protected guard={!signedIn || !hasCompany}>
        <Stack.Screen name="create-company" />
      </Stack.Protected>
      <Stack.Protected guard={signedIn && hasCompany}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    InstrumentSerif_400Regular, Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold, Manrope_800ExtraBold,
  });
  if (!fontsLoaded) return null;
  return (
    <AuthProvider>
      <StatusBar style="light" />
      <RootStack />
    </AuthProvider>
  );
}
