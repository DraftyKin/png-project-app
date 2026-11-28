import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { Button, Card, Empty, ErrorNote, Hero, Pill, Screen, s } from '@/components/ui';
import { supabase } from '@/lib/supabase';
import { C, F } from '@/lib/theme';
import { ROLE_LABEL, type TeamMember } from '@/lib/types';
import { must, useLoad } from '@/lib/use-load';

const expiresSoon = (d: string | null) => !!d && new Date(d).getTime() - Date.now() < 30 * 864e5;
const initials = (n: string) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('');

export default function People() {
  const { data, error } = useLoad<TeamMember[]>(async () => must(await supabase.from('team_members').select('*').order('full_name')) as TeamMember[], []);
  const subs = data.filter((p) => p.is_subcontractor).length;

  return (
    <Screen hero={<Hero eyebrow="People" title="Team and subcontractors" subtitle={`${data.length} people · ${subs} subcontractor${subs === 1 ? '' : 's'}`} />}>
      <ErrorNote message={error} />
      <Button label="Add a person" kind="gold" icon="add" onPress={() => router.push('/people/new')} />
      {data.length === 0 && !error && <Empty title="No one added yet" body="Add your staff and subcontractors once. Their numbers will drive WhatsApp groups in phase 2." />}
      {data.length > 0 && (
        <Card style={{ paddingVertical: 4 }}>
          {data.map((p, i) => {
            const expiring = expiresSoon(p.insurance_expiry);
            return (
              <View key={p.id} style={[s.rowLine, i === data.length - 1 && { borderBottomWidth: 0 }]}>
                <View style={{ width: 46, height: 46, borderRadius: 16, backgroundColor: p.is_subcontractor ? C.goldSoft : C.ink, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontFamily: F.serif, fontSize: 20, color: p.is_subcontractor ? '#3D2A06' : C.goldLight }}>{initials(p.full_name)}</Text>
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={s.name}>{p.full_name}</Text>
                  <Text style={s.meta}>{p.is_subcontractor ? `${p.subcontractor_company ?? 'Subcontractor'} · ` : ''}{p.trade ?? ROLE_LABEL[p.role]}</Text>
                  {expiring ? <Text style={[s.meta, { color: C.bad }]}>Insurance expires {p.insurance_expiry}</Text> : null}
                </View>
                <Pill label={p.recording_consent ? 'Consent ✓' : 'No consent'} tone={p.recording_consent ? 'ok' : 'warn'} />
              </View>
            );
          })}
        </Card>
      )}
    </Screen>
  );
}
