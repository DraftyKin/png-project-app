import { useState } from 'react';
import { Text } from 'react-native';

import { Button, Card, ErrorNote, Field, Hero, Screen } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { C, F } from '@/lib/theme';

export default function CreateCompany() {
  const { session, refresh, signOut } = useAuth();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [ipa, setIpa] = useState('');
  const [tin, setTin] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checkEmail, setCheckEmail] = useState(false);

  async function submit() {
    setBusy(true); setError(null);
    try {
      let active = session;
      if (!active) {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(), password,
          options: { data: { full_name: fullName.trim(), phone: phone.trim() } },
        });
        if (error) throw error;
        active = data.session;
        if (!active) { setCheckEmail(true); return; }
      }
      const { error } = await supabase.rpc('create_company', {
        p_name: companyName.trim(), p_ipa_number: ipa.trim() || null, p_tin: tin.trim() || null,
        p_full_name: fullName.trim() || null, p_phone: phone.trim() || null,
      });
      if (error) throw error;
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  if (checkEmail) {
    return (
      <Screen tabBar={false} hero={<Hero back eyebrow="Almost there" title="Check your email" />}>
        <Card style={{ gap: 8 }}>
          <Text style={{ fontFamily: F.bold, fontSize: 15, color: C.text }}>Confirm your email address</Text>
          <Text style={{ fontFamily: F.regular, fontSize: 14, lineHeight: 21, color: C.muted }}>
            We sent a link to {email}. Open it, sign in, and you&apos;ll come straight back here to finish setting up {companyName || 'your company'}.
          </Text>
        </Card>
      </Screen>
    );
  }

  const ready = companyName.trim() && (session || (email && password.length >= 8 && fullName.trim()));
  return (
    <Screen tabBar={false} hero={<Hero back={!session} eyebrow="Get started" title="Create your company" subtitle="Your company gets its own secure workspace. Only people you add can see it." />}>
      {!session && (
        <>
          <Field label="Your full name" value={fullName} onChangeText={setFullName} placeholder="e.g. Navu Kila" autoComplete="name" />
          <Field label="Mobile number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="+675 7xxx xxxx" />
          <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="you@company.com" />
          <Field label="Password (8 characters or more)" value={password} onChangeText={setPassword} secureTextEntry />
        </>
      )}
      {session && (
        <Field label="Your full name" value={fullName} onChangeText={setFullName} placeholder="e.g. Navu Kila" />
      )}
      <Field label="Company name" value={companyName} onChangeText={setCompanyName} placeholder="e.g. Wonder Civil Consultants" />
      <Field label="IPA registration number (optional)" value={ipa} onChangeText={setIpa} autoCapitalize="characters" />
      <Field label="TIN (optional)" value={tin} onChangeText={setTin} keyboardType="number-pad" />
      <ErrorNote message={error} />
      <Button label="Create workspace" kind="gold" onPress={submit} loading={busy} disabled={!ready} />
      {session && <Button label="Sign out" kind="outline" onPress={signOut} />}
    </Screen>
  );
}
