import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, Text, View } from 'react-native';

import { Button, Card, Choice, ErrorNote, Field, Hero, Screen, SectionTitle, s } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { shortDate } from '@/lib/dates';
import { supabase } from '@/lib/supabase';
import { C, F, today } from '@/lib/theme';
import { LEVEL_LABEL, METHOD_LABEL, type ContactMethod, type Stakeholder, type StakeholderContact } from '@/lib/types';
import { must, useLoad } from '@/lib/use-load';

type Data = { stakeholder: Stakeholder | null; contacts: StakeholderContact[] };

export default function StakeholderDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { company } = useAuth();
  const { data, error, reload } = useLoad<Data>(async () => {
    const [st, ct] = await Promise.all([
      supabase.from('stakeholders').select('*').eq('id', id).single(),
      supabase.from('stakeholder_contacts').select('*').eq('stakeholder_id', id).order('contact_date', { ascending: false }).order('created_at', { ascending: false }),
    ]);
    return { stakeholder: must(st) as Stakeholder, contacts: must(ct) as StakeholderContact[] };
  }, { stakeholder: null, contacts: [] }, [id]);

  const [method, setMethod] = useState<ContactMethod>('call');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(today());
  const [nextAction, setNextAction] = useState('');
  const [nextDate, setNextDate] = useState('');
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const x = data.stakeholder;

  async function logContact() {
    setBusy(true); setSaveError(null);
    const { error } = await supabase.from('stakeholder_contacts').insert({
      company_id: company!.id, stakeholder_id: id, method, note: note.trim(), contact_date: date,
      next_action: nextAction.trim() || null, next_action_date: nextDate || null,
    });
    setBusy(false);
    if (error) return setSaveError(error.message);
    setNote(''); setNextAction(''); setNextDate('');
    reload();
  }

  return (
    <Screen hero={<Hero back eyebrow={x ? LEVEL_LABEL[x.level] : 'Stakeholder'} title={x?.name ?? 'Loading…'} subtitle={x?.role ?? undefined} />}>
      <ErrorNote message={error} />
      {x && (x.phone || x.email) ? (
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {x.phone ? <View style={{ flex: 1 }}><Button label="Call" kind="outline" onPress={() => Linking.openURL(`tel:${x.phone}`)} /></View> : null}
          {x.phone ? <View style={{ flex: 1 }}><Button label="WhatsApp" kind="outline" onPress={() => Linking.openURL(`https://wa.me/${x.phone!.replace(/[^0-9]/g, '')}`)} /></View> : null}
          {x.email ? <View style={{ flex: 1 }}><Button label="Email" kind="outline" onPress={() => Linking.openURL(`mailto:${x.email}`)} /></View> : null}
        </View>
      ) : null}
      {x?.next_action ? (
        <Card style={{ gap: 4, backgroundColor: x.next_action_date && x.next_action_date <= today() ? C.warnBg : C.card }}>
          <Text style={s.meta}>Next action</Text>
          <Text style={s.value}>{x.next_action}{x.next_action_date ? ` · ${shortDate(x.next_action_date)}` : ''}</Text>
        </Card>
      ) : null}

      <SectionTitle>Log a contact</SectionTitle>
      <Card style={{ gap: 14 }}>
        <Choice value={method} onChange={setMethod} options={(Object.keys(METHOD_LABEL) as ContactMethod[]).map((k) => ({ value: k, label: METHOD_LABEL[k] }))} />
        <Field label="What was discussed or agreed?" value={note} onChangeText={setNote} multiline placeholder="e.g. Agreed outage window, waiting on date confirmation." />
        <Field label="Date (YYYY-MM-DD)" value={date} onChangeText={setDate} />
        <Field label="Next action (optional)" value={nextAction} onChangeText={setNextAction} placeholder="e.g. Confirm outage date" />
        <Field label="Next action date (YYYY-MM-DD)" value={nextDate} onChangeText={setNextDate} />
        <ErrorNote message={saveError} />
        <Button label="Save to contact log" icon="check" onPress={logContact} loading={busy} disabled={!note.trim()} />
      </Card>

      <SectionTitle>Contact log</SectionTitle>
      <Card style={{ paddingVertical: 4 }}>
        {data.contacts.length === 0 ? <Text style={[s.meta, { paddingVertical: 14 }]}>No contacts logged yet.</Text> : data.contacts.map((c, i) => (
          <View key={c.id} style={[s.rowLine, { alignItems: 'flex-start' }, i === data.contacts.length - 1 && { borderBottomWidth: 0 }]}>
            <View style={{ width: 58 }}>
              <Text style={{ fontFamily: F.bold, fontSize: 12, color: C.goldText }}>{METHOD_LABEL[c.method]}</Text>
              <Text style={s.meta}>{shortDate(c.contact_date)}</Text>
            </View>
            <Text style={{ flex: 1, fontFamily: F.regular, fontSize: 14, lineHeight: 20, color: C.text }}>{c.note}</Text>
          </View>
        ))}
      </Card>
      <Text style={[s.meta, { textAlign: 'center' }]}>Contact records are permanent and cannot be edited.</Text>
    </Screen>
  );
}
