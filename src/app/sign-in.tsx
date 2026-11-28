import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Button, ErrorNote, Field, Screen } from '@/components/ui';
import { supabase } from '@/lib/supabase';
import { C, F } from '@/lib/theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function SignIn() {
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function signIn() {
    setBusy(true); setError(null);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) setError(error.message);
    setBusy(false);
  }

  return (
    <Screen
      tabBar={false}
      hero={
        <View style={{ backgroundColor: C.ink, paddingTop: insets.top + 56, paddingHorizontal: 26, paddingBottom: 40, borderBottomLeftRadius: 36, borderBottomRightRadius: 36, gap: 18 }}>
          <View style={{ width: 64, height: 64, borderRadius: 20, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="grid" color={C.ink} size={34} strokeWidth={2.2} />
          </View>
          <Text style={{ fontFamily: F.serif, fontSize: 44, lineHeight: 46, color: C.cream }}>PNG Project App</Text>
          <Text style={{ fontFamily: F.regular, fontSize: 16, lineHeight: 23, color: C.mutedOnDark }}>Every message recorded. Every decision checked. No work without sign-off.</Text>
        </View>
      }>
      <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" placeholder="you@company.com" />
      <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry autoComplete="password" placeholder="Your password" />
      <ErrorNote message={error} />
      <Button label="Sign in" onPress={signIn} loading={busy} disabled={!email || !password} />
      <Button label="Create a company account" kind="outline" icon="add" onPress={() => router.push('/create-company')} />
    </Screen>
  );
}
