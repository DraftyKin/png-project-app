import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Bar, Button, Card, Choice, ErrorNote, Hero, Screen, s } from '@/components/ui';
import { expectedPercent, shortDate } from '@/lib/dates';
import { supabase } from '@/lib/supabase';
import { C, F, today } from '@/lib/theme';
import type { ProgrammeItem } from '@/lib/types';
import { must, useLoad } from '@/lib/use-load';

const STEPS = ['0', '25', '50', '75', '100'] as const;

export default function ProgrammeItemDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: item, error } = useLoad<ProgrammeItem | null>(async () => must(await supabase.from('programme_items').select('*').eq('id', id).single()) as ProgrammeItem, null, [id]);
  const [pct, setPct] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  if (!item) return <Screen hero={<Hero back eyebrow="Programme" title="Loading…" />}><ErrorNote message={error} /></Screen>;
  const current = pct ?? String(item.percent_complete);
  const expected = expectedPercent(item.start_date, item.end_date, today());
  const isMilestone = item.kind === 'milestone';

  async function save() {
    setBusy(true); setSaveError(null);
    const { error } = await supabase.from('programme_items').update({ percent_complete: Number(current) }).eq('id', id);
    setBusy(false);
    if (error) return setSaveError(error.message);
    router.back();
  }

  return (
    <Screen hero={<Hero back eyebrow={isMilestone ? 'Milestone' : 'Task'} title={item.name} subtitle={isMilestone ? `Planned ${shortDate(item.end_date)}` : `${shortDate(item.start_date)} to ${shortDate(item.end_date)}`} />}>
      {!isMilestone && (
        <Card style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <View><Text style={s.meta}>Actual</Text><Text style={{ fontFamily: F.serif, fontSize: 30, color: C.text }}>{current}%</Text></View>
            <View style={{ alignItems: 'flex-end' }}><Text style={s.meta}>Expected by today</Text><Text style={{ fontFamily: F.serif, fontSize: 30, color: Number(current) + 10 < expected ? C.warn : C.text }}>{expected}%</Text></View>
          </View>
          <Bar pct={Number(current)} color={Number(current) + 10 < expected ? C.warnBar : C.okBar} />
        </Card>
      )}
      {isMilestone ? (
        <Choice label="Status" value={current === '100' ? '100' : '0'} onChange={(v) => setPct(v)} options={[{ value: '0', label: 'Not yet achieved' }, { value: '100', label: 'Achieved' }]} />
      ) : (
        <Choice label="Update progress" value={(STEPS as readonly string[]).includes(current) ? current : '0'} onChange={(v) => setPct(v)} options={STEPS.map((v) => ({ value: v, label: `${v}%` }))} />
      )}
      <ErrorNote message={saveError} />
      <Button label="Save progress" icon="check" onPress={save} loading={busy} disabled={pct === null} />
    </Screen>
  );
}
