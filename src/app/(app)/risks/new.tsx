import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';

import { ProjectPicker } from '@/components/project-picker';
import { Button, Card, Choice, ErrorNote, Field, Hero, Pill, Screen } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { addDays } from '@/lib/dates';
import { supabase } from '@/lib/supabase';
import { C, F, today } from '@/lib/theme';
import { CONSEQUENCE, LIKELIHOOD } from '@/lib/types';
import { useProjects } from '@/lib/use-projects';

type Level = '1' | '2' | '3';

export default function NewRisk() {
  const params = useLocalSearchParams<{ project?: string }>();
  const { company, session } = useAuth();
  const { projects, projectId, setProjectId } = useProjects(params.project);
  const [title, setTitle] = useState('');
  const [likelihood, setLikelihood] = useState<Level>('2');
  const [consequence, setConsequence] = useState<Level>('2');
  const [control, setControl] = useState('');
  const [owner, setOwner] = useState('');
  const [review, setReview] = useState(addDays(today(), 7));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const score = Number(likelihood) * Number(consequence);
  const rating = score >= 6 ? 'High' : score >= 3 ? 'Medium' : 'Low';

  async function save() {
    setBusy(true); setError(null);
    const { error } = await supabase.from('risks').insert({
      company_id: company!.id, project_id: projectId, title: title.trim(),
      likelihood: Number(likelihood), consequence: Number(consequence),
      control: control.trim() || null, owner: owner.trim() || null, review_date: review || null, created_by: session!.user.id,
    });
    setBusy(false);
    if (error) return setError(error.message);
    router.back();
  }

  return (
    <Screen hero={<Hero back eyebrow="Risk register" title="Add a risk" />}>
      <ProjectPicker projects={projects} value={projectId} onChange={setProjectId} />
      <Field label="What could go wrong?" value={title} onChangeText={setTitle} placeholder="e.g. Culvert pipe delivery delay" />
      <Choice label="Likelihood" value={likelihood} onChange={setLikelihood} options={LIKELIHOOD.map((l, i) => ({ value: String(i + 1) as Level, label: l }))} />
      <Choice label="Consequence" value={consequence} onChange={setConsequence} options={CONSEQUENCE.map((c, i) => ({ value: String(i + 1) as Level, label: c }))} />
      <Card style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ fontFamily: F.bold, fontSize: 15, color: C.text }}>Rating</Text>
        <Pill label={rating} tone={rating === 'High' ? 'bad' : rating === 'Medium' ? 'warn' : 'ok'} />
      </Card>
      <Field label="Control (what you're doing about it)" value={control} onChangeText={setControl} multiline placeholder="e.g. Second supplier quoted. Resequence backfill." />
      <Field label="Owner" value={owner} onChangeText={setOwner} placeholder="e.g. Site supervisor" />
      <Field label="Next review (YYYY-MM-DD)" value={review} onChangeText={setReview} />
      <ErrorNote message={error} />
      <Button label="Save risk" icon="check" onPress={save} loading={busy} disabled={!projectId || !title.trim()} />
    </Screen>
  );
}
