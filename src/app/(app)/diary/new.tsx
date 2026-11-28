import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { Icon } from '@/components/icon';
import { ProjectPicker } from '@/components/project-picker';
import { Button, Card, Choice, ErrorNote, Field, Hero, Screen, s } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { C, F, today } from '@/lib/theme';
import type { Project } from '@/lib/types';
import { must, useLoad } from '@/lib/use-load';

type Weather = 'fine' | 'rain' | 'storm';

export default function NewDiary() {
  const params = useLocalSearchParams<{ project?: string }>();
  const { company, session } = useAuth();
  const { data: projects } = useLoad<Project[]>(async () => must(await supabase.from('projects').select('*').eq('status', 'active').order('name')) as Project[], []);
  const [projectId, setProjectId] = useState<string | null>(params.project ?? null);
  const [date, setDate] = useState(today());
  const [weather, setWeather] = useState<Weather>('fine');
  const [workers, setWorkers] = useState('');
  const [hours, setHours] = useState('8');
  const [plant, setPlant] = useState<{ machine: string; hours: string }[]>([{ machine: '', hours: '' }]);
  const [issues, setIssues] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const chosen = projectId ?? (projects.length === 1 ? projects[0].id : null);

  async function save() {
    setBusy(true); setError(null);
    const { error } = await supabase.from('diary_entries').insert({
      company_id: company!.id, project_id: chosen, entry_date: date, weather,
      workers: Number(workers) || 0, hours_each: Number(hours) || 0,
      plant: plant.filter((p) => p.machine.trim()).map((p) => ({ machine: p.machine.trim(), hours: Number(p.hours) || 0 })),
      issues: issues.trim() || null, created_by: session!.user.id,
    });
    setBusy(false);
    if (error) return setError(error.message);
    router.back();
  }

  return (
    <Screen hero={<Hero back eyebrow="Site diary" title="New entry" />}>
      <ProjectPicker projects={projects} value={chosen} onChange={setProjectId} />
      <Field label="Date (YYYY-MM-DD)" value={date} onChangeText={setDate} />
      <Choice label="Weather" value={weather} onChange={setWeather} options={[{ value: 'fine', label: 'Fine' }, { value: 'rain', label: 'Rain' }, { value: 'storm', label: 'Storm' }]} />
      <Card style={{ gap: 12 }}>
        <Text style={{ fontFamily: F.serif, fontSize: 22, color: C.text }}>Labour on site</Text>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ flex: 1 }}><Field label="Workers" value={workers} onChangeText={setWorkers} keyboardType="number-pad" placeholder="12" /></View>
          <View style={{ flex: 1 }}><Field label="Hours each" value={hours} onChangeText={setHours} keyboardType="numeric" /></View>
        </View>
      </Card>
      <Card style={{ gap: 12 }}>
        <Text style={{ fontFamily: F.serif, fontSize: 22, color: C.text }}>Plant hours</Text>
        {plant.map((p, i) => (
          <View key={i} style={{ flexDirection: 'row', gap: 10 }}>
            <TextInput accessibilityLabel="Machine" style={[s.input, { flex: 2 }]} placeholder="e.g. Grader 140K" placeholderTextColor="#8C958F" value={p.machine}
              onChangeText={(v) => setPlant(plant.map((x, j) => (j === i ? { ...x, machine: v } : x)))} />
            <TextInput accessibilityLabel="Hours" style={[s.input, { flex: 1 }]} placeholder="Hrs" placeholderTextColor="#8C958F" keyboardType="numeric" value={p.hours}
              onChangeText={(v) => setPlant(plant.map((x, j) => (j === i ? { ...x, hours: v } : x)))} />
          </View>
        ))}
        <Pressable accessibilityRole="button" onPress={() => setPlant([...plant, { machine: '', hours: '' }])} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44 }}>
          <Icon name="add" color={C.goldText} size={18} />
          <Text style={{ fontFamily: F.bold, fontSize: 14, color: C.goldText }}>Add machine</Text>
        </Pressable>
      </Card>
      <Field label="Issues or delays" value={issues} onChangeText={setIssues} multiline placeholder="e.g. Culvert pipes delivery late, expected Monday." />
      <ErrorNote message={error} />
      <Button label="Save diary" onPress={save} loading={busy} disabled={!chosen || !date} icon="check" />
    </Screen>
  );
}
