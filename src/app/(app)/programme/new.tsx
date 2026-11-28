import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { ProjectPicker } from '@/components/project-picker';
import { Button, Choice, ErrorNote, Field, Hero, Screen } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { addDays } from '@/lib/dates';
import { supabase } from '@/lib/supabase';
import { today } from '@/lib/theme';
import { useProjects } from '@/lib/use-projects';

export default function NewProgrammeItem() {
  const params = useLocalSearchParams<{ project?: string }>();
  const { company, session } = useAuth();
  const { projects, projectId, setProjectId } = useProjects(params.project);
  const [kind, setKind] = useState<'task' | 'milestone'>('task');
  const [name, setName] = useState('');
  const [start, setStart] = useState(today());
  const [end, setEnd] = useState(addDays(today(), 14));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setBusy(true); setError(null);
    const { error } = await supabase.from('programme_items').insert({
      company_id: company!.id, project_id: projectId, kind, name: name.trim(),
      start_date: kind === 'milestone' ? end : start, end_date: end, created_by: session!.user.id,
    });
    setBusy(false);
    if (error) return setError(error.message);
    router.back();
  }

  return (
    <Screen hero={<Hero back eyebrow="Programme" title="Add to programme" />}>
      <ProjectPicker projects={projects} value={projectId} onChange={setProjectId} />
      <Choice label="Type" value={kind} onChange={setKind} options={[{ value: 'task', label: 'Task' }, { value: 'milestone', label: 'Milestone' }]} />
      <Field label={kind === 'task' ? 'Task name' : 'Milestone name'} value={name} onChangeText={setName} placeholder={kind === 'task' ? 'e.g. Culvert installation' : 'e.g. Practical completion'} />
      {kind === 'task' && <Field label="Start (YYYY-MM-DD)" value={start} onChangeText={setStart} />}
      <Field label={kind === 'task' ? 'Finish (YYYY-MM-DD)' : 'Planned date (YYYY-MM-DD)'} value={end} onChangeText={setEnd} />
      <ErrorNote message={error} />
      <Button label="Save" icon="check" onPress={save} loading={busy} disabled={!projectId || !name.trim() || (kind === 'task' && end < start)} />
    </Screen>
  );
}
