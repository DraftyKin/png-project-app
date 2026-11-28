import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { ProjectPicker } from '@/components/project-picker';
import { Button, Card, Choice, Empty, ErrorNote, Hero, Pill, Screen, s } from '@/components/ui';
import { shortDate } from '@/lib/dates';
import { supabase } from '@/lib/supabase';
import { C, F } from '@/lib/theme';
import { CONSEQUENCE, LIKELIHOOD, type Risk, type RiskRating } from '@/lib/types';
import { must, useLoad } from '@/lib/use-load';
import { useProjects } from '@/lib/use-projects';

const ZONE = (l: number, c: number): RiskRating => (l * c >= 6 ? 'high' : l * c >= 3 ? 'medium' : 'low');
const ZONE_BG: Record<RiskRating, string> = { high: '#5C1F1A', medium: '#5A4416', low: '#1F3B30' };
const ZONE_FG: Record<RiskRating, string> = { high: '#FFD9D4', medium: C.goldLight, low: '#A8E2C6' };
const PILL: Record<RiskRating, 'bad' | 'warn' | 'ok'> = { high: 'bad', medium: 'warn', low: 'ok' };
type Filter = 'all' | RiskRating;

export default function Risks() {
  const { projects, projectId, setProjectId, project } = useProjects();
  const [filter, setFilter] = useState<Filter>('all');
  const { data: risks, error } = useLoad<Risk[]>(async () => projectId
    ? must(await supabase.from('risks').select('*').eq('project_id', projectId).eq('status', 'open').order('created_at')) as Risk[]
    : [], [], [projectId]);

  const count = (r: RiskRating) => risks.filter((x) => x.rating === r).length;
  const shown = filter === 'all' ? risks : risks.filter((r) => r.rating === filter);
  const order: RiskRating[] = ['high', 'medium', 'low'];
  shown.sort((a, b) => order.indexOf(a.rating) - order.indexOf(b.rating));

  return (
    <Screen hero={
      <Hero back eyebrow="Risk register" title={project?.name ?? 'Risks'}>
        <View style={{ backgroundColor: C.ink2, borderRadius: 20, padding: 16, gap: 10 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ fontFamily: F.bold, fontSize: 13, color: C.cream }}>Risk heat map</Text>
            <Text style={{ fontFamily: F.regular, fontSize: 12, color: C.mutedOnDark }}>{count('high')} high · {count('medium')} medium · {count('low')} low</Text>
          </View>
          {[3, 2, 1].map((l) => (
            <View key={l} style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
              <Text style={{ width: 60, fontFamily: F.regular, fontSize: 11, color: C.mutedOnDark }}>{LIKELIHOOD[l - 1]}</Text>
              {[1, 2, 3].map((c) => {
                const n = risks.filter((r) => r.likelihood === l && r.consequence === c).length;
                const z = ZONE(l, c);
                return (
                  <View key={c} style={{ flex: 1, height: 40, borderRadius: 10, backgroundColor: ZONE_BG[z], alignItems: 'center', justifyContent: 'center' }}>
                    {n > 0 && <Text style={{ fontFamily: F.black, fontSize: 15, color: ZONE_FG[z] }}>{n}</Text>}
                  </View>
                );
              })}
            </View>
          ))}
          <View style={{ flexDirection: 'row', gap: 6, paddingLeft: 66 }}>
            {CONSEQUENCE.map((c) => <Text key={c} style={{ flex: 1, textAlign: 'center', fontFamily: F.regular, fontSize: 11, color: C.mutedOnDark }}>{c}</Text>)}
          </View>
        </View>
      </Hero>
    }>
      <ErrorNote message={error} />
      <ProjectPicker projects={projects} value={projectId} onChange={setProjectId} />
      <Button label="Add a risk" kind="gold" icon="add" disabled={!projectId} onPress={() => router.push({ pathname: '/risks/new', params: { project: projectId! } })} />
      <Choice value={filter} onChange={setFilter} options={[{ value: 'all', label: 'All' }, { value: 'high', label: 'High' }, { value: 'medium', label: 'Medium' }, { value: 'low', label: 'Low' }]} />
      {shown.length === 0 && !error && <Empty title={risks.length ? 'Nothing at this level' : 'No risks logged'} body="Log what could delay the job or blow the budget, with a control for each." />}
      {shown.map((r) => (
        <Card key={r.id} style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={[s.meta, { fontFamily: F.bold }]}>{r.ref} · {LIKELIHOOD[r.likelihood - 1]} × {CONSEQUENCE[r.consequence - 1]}</Text>
            <Pill label={r.rating[0].toUpperCase() + r.rating.slice(1)} tone={PILL[r.rating]} />
          </View>
          <Text style={[s.name, { fontSize: 16 }]}>{r.title}</Text>
          {r.control ? (
            <View style={{ backgroundColor: C.field, borderRadius: 14, padding: 12, gap: 4 }}>
              <Text style={{ fontFamily: F.bold, fontSize: 11, letterSpacing: 0.6, color: C.muted }}>CONTROL</Text>
              <Text style={{ fontFamily: F.regular, fontSize: 13, lineHeight: 19, color: C.text }}>{r.control}</Text>
            </View>
          ) : null}
          <View style={{ flexDirection: 'row' }}>
            <View style={{ flex: 1 }}><Text style={s.meta}>Owner</Text><Text style={s.value}>{r.owner ?? '—'}</Text></View>
            <View style={{ flex: 1 }}><Text style={s.meta}>Next review</Text><Text style={s.value}>{shortDate(r.review_date) || '—'}</Text></View>
          </View>
        </Card>
      ))}
    </Screen>
  );
}
