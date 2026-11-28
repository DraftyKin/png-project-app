import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { Bar, Button, Card, Empty, ErrorNote, Hero, Pill, Screen, s } from '@/components/ui';
import { supabase } from '@/lib/supabase';
import { C, cardShadow, kina } from '@/lib/theme';
import type { Project } from '@/lib/types';
import { must, useLoad } from '@/lib/use-load';

type Row = Project & { spent: number };

export default function Projects() {
  const { data, error } = useLoad<Row[]>(async () => {
    const [p, c] = await Promise.all([
      supabase.from('projects').select('*').order('created_at', { ascending: false }),
      supabase.from('costs').select('project_id, amount'),
    ]);
    const costs = must(c) as { project_id: string; amount: number }[];
    return (must(p) as Project[]).map((proj) => ({ ...proj, spent: costs.filter((x) => x.project_id === proj.id).reduce((a, x) => a + Number(x.amount), 0) }));
  }, []);

  return (
    <Screen hero={<Hero eyebrow="Projects" title="Your jobs" subtitle={`${data.length} project${data.length === 1 ? '' : 's'}`} />}>
      <ErrorNote message={error} />
      <Button label="New project" kind="gold" icon="add" onPress={() => router.push('/projects/new')} />
      {data.length === 0 && !error && <Empty title="No projects yet" body="Create your first project to start logging diaries and costs." />}
      {data.map((p) => {
        const pct = p.budget ? Math.round((p.spent / p.budget) * 100) : 0;
        return (
          <Pressable key={p.id} accessibilityRole="button" onPress={() => router.push(`/projects/${p.id}`)}
            style={({ pressed }) => ({ backgroundColor: C.card, borderRadius: 22, padding: 18, gap: 14, boxShadow: cardShadow, transform: [{ scale: pressed ? 0.98 : 1 }] })}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}>
              <View style={{ flex: 1, gap: 3 }}>
                <Text style={s.name}>{p.name}</Text>
                <Text style={s.meta}>{p.client ?? 'No client set'}</Text>
              </View>
              <Pill label={pct >= 100 ? 'Over budget' : pct >= 80 ? 'Over 80%' : 'On track'} tone={pct >= 100 ? 'bad' : pct >= 80 ? 'warn' : 'ok'} />
            </View>
            <View style={{ gap: 6 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={s.meta}>Spent {kina(p.spent)} of {p.budget ? kina(p.budget) : 'no budget'}</Text>
                <Text style={[s.meta, { color: C.text }]}>{p.budget ? `${pct}%` : ''}</Text>
              </View>
              <Bar pct={pct} color={pct >= 80 ? C.warnBar : C.okBar} />
            </View>
          </Pressable>
        );
      })}
      {data.length > 0 && <Card style={{ padding: 14 }}><Text style={s.meta}>Tap a project to see its diary, costs and team.</Text></Card>}
    </Screen>
  );
}
