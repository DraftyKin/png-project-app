import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { Button, Card, Empty, ErrorNote, Hero, Screen, SectionTitle, s } from '@/components/ui';
import { supabase } from '@/lib/supabase';
import { C, F, kina } from '@/lib/theme';
import { COST_LABEL, type Cost, type CostCategory } from '@/lib/types';
import { must, useLoad } from '@/lib/use-load';

export default function Costs() {
  const { data, error } = useLoad<Cost[]>(async () =>
    must(await supabase.from('costs').select('*, projects(name)').order('cost_date', { ascending: false }).limit(100)) as Cost[], []);
  const total = data.reduce((a, c) => a + Number(c.amount), 0);
  const byCat = (Object.keys(COST_LABEL) as CostCategory[]).map((k) => [k, data.filter((c) => c.category === k).reduce((a, c) => a + Number(c.amount), 0)] as const).filter(([, v]) => v > 0);

  return (
    <Screen hero={
      <Hero back eyebrow="Costs" title="All spending">
        <View style={{ backgroundColor: C.ink2, borderRadius: 20, padding: 16 }}>
          <Text style={{ fontFamily: F.regular, fontSize: 12, color: C.mutedOnDark }}>Total logged</Text>
          <Text style={{ fontFamily: F.serif, fontSize: 36, color: C.cream }}>{kina(total)}</Text>
        </View>
      </Hero>
    }>
      <ErrorNote message={error} />
      <Button label="Add cost" kind="gold" icon="add" onPress={() => router.push('/costs/new')} />
      {byCat.length > 0 && (
        <Card style={{ gap: 12 }}>
          {byCat.map(([k, v]) => (
            <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={s.value}>{COST_LABEL[k]}</Text>
              <Text style={s.meta}>{kina(v)} · {Math.round((v / total) * 100)}%</Text>
            </View>
          ))}
        </Card>
      )}
      <SectionTitle>Recent costs</SectionTitle>
      {data.length === 0 && !error ? <Empty title="No costs yet" body="Log materials, plant hire and labour against each project." /> : (
        <Card style={{ paddingVertical: 4 }}>
          {data.map((c, i) => (
            <View key={c.id} style={[s.rowLine, i === data.length - 1 && { borderBottomWidth: 0 }]}>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={s.value}>{c.description}</Text>
                <Text style={s.meta}>{c.projects?.name} · {COST_LABEL[c.category]} · {c.cost_date}</Text>
              </View>
              <Text style={s.value}>{kina(c.amount)}</Text>
            </View>
          ))}
        </Card>
      )}
    </Screen>
  );
}
