import { router } from 'expo-router';
import { useState } from 'react';

import { Button, ErrorNote, Field, Hero, Screen } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { today } from '@/lib/theme';

export default function NewProject() {
  const { company, session } = useAuth();
  const [name, setName] = useState('');
  const [client, setClient] = useState('');
  const [budget, setBudget] = useState('');
  const [start, setStart] = useState(today());
  const [end, setEnd] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setBusy(true); setError(null);
    const { data, error } = await supabase.from('projects').insert({
      company_id: company!.id, name: name.trim(), client: client.trim() || null,
      budget: budget ? Number(budget.replace(/[^0-9.]/g, '')) : null,
      start_date: start || null, end_date: end || null, created_by: session!.user.id,
    }).select('id').single();
    setBusy(false);
    if (error) return setError(error.message);
    router.replace(`/projects/${data.id}`);
  }

  return (
    <Screen hero={<Hero back eyebrow="Projects" title="New project" />}>
      <Field label="Project name" value={name} onChangeText={setName} placeholder="e.g. Hohola Drainage Upgrade" />
      <Field label="Client" value={client} onChangeText={setClient} placeholder="e.g. City authority" />
      <Field label="Budget (Kina)" value={budget} onChangeText={setBudget} keyboardType="numeric" placeholder="420000" />
      <Field label="Start date (YYYY-MM-DD)" value={start} onChangeText={setStart} />
      <Field label="Planned finish (YYYY-MM-DD)" value={end} onChangeText={setEnd} placeholder="2027-02-05" />
      <ErrorNote message={error} />
      <Button label="Create project" kind="gold" onPress={save} loading={busy} disabled={!name.trim()} />
    </Screen>
  );
}
