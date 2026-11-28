import { router } from 'expo-router';
import { useState } from 'react';
import { Switch, Text, View } from 'react-native';

import { Button, Card, Choice, ErrorNote, Field, Hero, Screen, s } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { C, F } from '@/lib/theme';
import { ROLE_LABEL, type Role } from '@/lib/types';

const ROLES: Role[] = ['project_manager', 'supervisor', 'member', 'subcontractor', 'client'];

export default function NewPerson() {
  const { company } = useAuth();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<Role>('member');
  const [trade, setTrade] = useState('');
  const [subCompany, setSubCompany] = useState('');
  const [insurance, setInsurance] = useState('');
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isSub = role === 'subcontractor';

  async function save() {
    setBusy(true); setError(null);
    const { error } = await supabase.from('team_members').insert({
      company_id: company!.id, full_name: name.trim(), phone: phone.trim() || null, email: email.trim() || null,
      role, trade: trade.trim() || null, is_subcontractor: isSub,
      subcontractor_company: isSub ? subCompany.trim() || null : null,
      insurance_expiry: isSub && insurance ? insurance : null, recording_consent: consent,
    });
    setBusy(false);
    if (error) return setError(error.message);
    router.back();
  }

  return (
    <Screen hero={<Hero back eyebrow="People" title="Add a person" subtitle="Their mobile number will be used for project WhatsApp groups." />}>
      <Field label="Full name" value={name} onChangeText={setName} placeholder="e.g. Grace T." />
      <Field label="Mobile (WhatsApp)" value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="+675 7xxx xxxx" />
      <Field label="Email (optional)" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      <Choice label="Role" value={role} onChange={setRole} options={ROLES.map((r) => ({ value: r, label: ROLE_LABEL[r] }))} />
      <Field label="Trade or position" value={trade} onChangeText={setTrade} placeholder="e.g. Grader operator" />
      {isSub && (
        <>
          <Field label="Subcontractor company" value={subCompany} onChangeText={setSubCompany} placeholder="e.g. Pipe Co. Ltd" />
          <Field label="Insurance expiry (YYYY-MM-DD)" value={insurance} onChangeText={setInsurance} placeholder="2027-06-30" />
        </>
      )}
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <View style={{ flex: 1, gap: 3 }}>
          <Text style={{ fontFamily: F.bold, fontSize: 15, color: C.text }}>Agrees to recorded comms</Text>
          <Text style={s.meta}>Required before they can join a recorded project group.</Text>
        </View>
        <Switch value={consent} onValueChange={setConsent} trackColor={{ true: C.okBar, false: C.border }} accessibilityLabel="Agrees to recorded comms" />
      </Card>
      <ErrorNote message={error} />
      <Button label="Save person" onPress={save} loading={busy} disabled={!name.trim()} icon="check" />
    </Screen>
  );
}
