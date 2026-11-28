import { router, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';

import { Bar, Button, Card, ErrorNote, Hero, Pill, Screen, SectionTitle, s } from '@/components/ui';
import { supabase } from '@/lib/supabase';
import { C, F, kina } from '@/lib/theme';
import { COST_LABEL, type Cost, type DiaryEntry, type Project } from '@/lib/types';
import { must, useLoad } from '@/lib/use-load';

type Data = { project: Project | null; diary: DiaryEntry[]; costs: Cost[] };

export default function ProjectDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, error } = useLoad<Data>(async () => {
    const [p, d, c] = await Promise.all([
      supabase.from('projects').select('*').eq('id', id).single(),
      supabase.from('diary_entries').select('*').eq('project_id', id).order('entry_date', { ascending: false }).limit(5),
      supabase.from('costs').select('*').eq('project_id', id).order('cost_date', { ascending: false }),
    ]);
    return { project: must(p) as Project, diary: must(d) as DiaryEntry[], costs: must(c) as Cost[] };
  }, { project: null, diary: [], costs: [] }, [id]);

  const p = data.project;
  const spent = data.costs.reduce((a, c) => a + Number(c.amount), 0);
  const pct = p?.budget ? Math.round((spent / p.budget) * 100) : 0;

  return (
    <Screen hero={
      <Hero back eyebrow="Project" title={p?.name ?? 'Loading…'} subtitle={p?.client ?? undefined}>
        <View style={{ backgroundColor: C.ink2, borderRadius: 20, padding: 16, gap: 10 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <View><Text style={{ fontFamily: F.regular, fontSize: 12, color: C.mutedOnDark }}>Budget</Text><Text style={{ fontFamily: F.serif, fontSize: 26, color: C.cream }}>{p?.budget ? kina(p.budget) : '—'}</Text></View>
            <View style={{ alignItems: 'flex-end' }}><Text style={{ fontFamily: F.regular, fontSize: 12, color: C.mutedOnDark }}>Spent</Text><Text style={{ fontFamily: F.serif, fontSize: 26, color: pct >= 80 ? C.gold : C.cream }}>{kina(spent)}</Text></View>
          </View>
          {p?.budget ? <Bar pct={pct} color={pct >= 80 ? C.gold : '#6FD0A6'} /> : null}
          {p?.budget ? <Text style={{ fontFamily: F.semibold, fontSize: 12, color: C.mutedOnDark }}>{pct}% of budget used</Text> : null}
        </View>
      </Hero>
    }>
      <ErrorNote message={error} />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}><Button label="Diary" icon="add" onPress={() => router.push({ pathname: '/diary/new', params: { project: id } })} /></View>
        <View style={{ flex: 1 }}><Button label="Cost" icon="add" kind="outline" onPress={() => router.push({ pathname: '/costs/new', params: { project: id } })} /></View>
      </View>

      <SectionTitle>Recent diary</SectionTitle>
      <Card style={{ paddingVertical: 4 }}>
        {data.diary.length === 0 ? <Text style={[s.meta, { paddingVertical: 14 }]}>No diary entries yet.</Text> : data.diary.map((d, i) => (
          <View key={d.id} style={[s.rowLine, i === data.diary.length - 1 && { borderBottomWidth: 0 }]}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={s.value}>{d.entry_date}</Text>
              <Text style={s.meta}>{d.workers} workers · {d.plant.length} machines{d.issues ? ` · ${d.issues}` : ''}</Text>
            </View>
            <Pill label={d.weather === 'fine' ? 'Fine' : d.weather === 'rain' ? 'Rain' : 'Storm'} tone={d.weather === 'fine' ? 'ok' : d.weather === 'rain' ? 'info' : 'warn'} />
          </View>
        ))}
      </Card>

      <SectionTitle>Costs</SectionTitle>
      <Card style={{ paddingVertical: 4 }}>
        {data.costs.length === 0 ? <Text style={[s.meta, { paddingVertical: 14 }]}>No costs logged yet.</Text> : data.costs.slice(0, 8).map((c, i, arr) => (
          <View key={c.id} style={[s.rowLine, i === arr.length - 1 && { borderBottomWidth: 0 }]}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={s.value}>{c.description}</Text>
              <Text style={s.meta}>{COST_LABEL[c.category]} · {c.cost_date}</Text>
            </View>
            <Text style={s.value}>{kina(c.amount)}</Text>
          </View>
        ))}
      </Card>
    </Screen>
  );
}
