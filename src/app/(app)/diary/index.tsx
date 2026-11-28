import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { Button, Card, Empty, ErrorNote, Hero, Pill, Screen, s } from '@/components/ui';
import { supabase } from '@/lib/supabase';
import type { DiaryEntry } from '@/lib/types';
import { must, useLoad } from '@/lib/use-load';

export default function Diary() {
  const { data, error } = useLoad<DiaryEntry[]>(async () =>
    must(await supabase.from('diary_entries').select('*, projects(name)').order('entry_date', { ascending: false }).limit(50)) as DiaryEntry[], []);

  return (
    <Screen hero={<Hero eyebrow="Site diary" title="Daily records" subtitle="Labour, plant, weather and issues for every day on site." />}>
      <ErrorNote message={error} />
      <Button label="New diary entry" kind="gold" icon="add" onPress={() => router.push('/diary/new')} />
      {data.length === 0 && !error && <Empty title="No entries yet" body="Log today's labour, plant and weather in under a minute." />}
      {data.length > 0 && (
        <Card style={{ paddingVertical: 4 }}>
          {data.map((d, i) => (
            <View key={d.id} style={[s.rowLine, i === data.length - 1 && { borderBottomWidth: 0 }]}>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={s.name}>{d.projects?.name ?? 'Project'}</Text>
                <Text style={s.meta}>{d.entry_date} · {d.workers} workers × {d.hours_each} h · {d.plant.reduce((a, m) => a + Number(m.hours), 0)} plant hrs</Text>
                {d.issues ? <Text style={[s.meta, { color: '#7A4A0B' }]}>{d.issues}</Text> : null}
              </View>
              <Pill label={d.weather === 'fine' ? 'Fine' : d.weather === 'rain' ? 'Rain' : 'Storm'} tone={d.weather === 'fine' ? 'ok' : d.weather === 'rain' ? 'info' : 'warn'} />
            </View>
          ))}
        </Card>
      )}
    </Screen>
  );
}
