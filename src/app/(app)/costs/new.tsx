import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { ProjectPicker } from '@/components/project-picker';
import { Button, Choice, ErrorNote, Field, Hero, Screen } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { today } from '@/lib/theme';
import { COST_LABEL, type CostCategory, type Project } from '@/lib/types';
import { must, useLoad } from '@/lib/use-load';

export default function NewCost() {
  const params = useLocalSearchParams<{ project?: string }>();
  const { company, session } = useAuth();
  const { data: projects } = useLoad<Project[]>(async () => must(await supabase.from('projects').select('*').order('name')) as Project[], []);
  const [projectId, setProjectId] = useState<string | null>(params.project ?? null);
  const [category, setCategory] = useState<CostCategory>('materials');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(today());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const chosen = projectId ?? (projects.length === 1 ? projects[0].id : null);

  async function save() {
    setBusy(true); setError(null);
    const { error } = await supabase.from('costs').insert({
      company_id: company!.id, project_id: chosen, category, description: description.trim(),
      amount: Number(amount.replace(/[^0-9.]/g, '')), cost_date: date, created_by: session!.user.id,
    });
    setBusy(false);
    if (error) return setError(error.message);
    router.back();
  }

  return (
    <Screen hero={<Hero back eyebrow="Costs" title="Add a cost" />}>
      <ProjectPicker projects={projects} value={chosen} onChange={setProjectId} />
      <Choice label="Category" value={category} onChange={setCategory} options={(Object.keys(COST_LABEL) as CostCategory[]).map((k) => ({ value: k, label: COST_LABEL[k] }))} />
      <Field label="Description" value={description} onChangeText={setDescription} placeholder="e.g. Gravel base course, 40 t" />
      <Field label="Amount (Kina)" value={amount} onChangeText={setAmount} keyboardType="numeric" placeholder="8400" />
      <Field label="Date (YYYY-MM-DD)" value={date} onChangeText={setDate} />
      <ErrorNote message={error} />
      <Button label="Save cost" onPress={save} loading={busy} disabled={!chosen || !description.trim() || !amount} icon="check" />
    </Screen>
  );
}
