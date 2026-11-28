import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { ProjectPicker } from '@/components/project-picker';
import { Button, Choice, ErrorNote, Field, Hero, Screen } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { LEVEL_LABEL, type StakeholderLevel } from '@/lib/types';
import { useProjects } from '@/lib/use-projects';

export default function NewStakeholder() {
  const params = useLocalSearchParams<{ project?: string }>();
  const { company, session } = useAuth();
  const { projects, projectId, setProjectId } = useProjects(params.project);
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [level, setLevel] = useState<StakeholderLevel>('keep_informed');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [nextAction, setNextAction] = useState('');
  const [nextDate, setNextDate] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setBusy(true); setError(null);
    const { error } = await supabase.from('stakeholders').insert({
      company_id: company!.id, project_id: projectId, name: name.trim(), role: role.trim() || null, level,
      phone: phone.trim() || null, email: email.trim() || null,
      next_action: nextAction.trim() || null, next_action_date: nextDate || null, created_by: session!.user.id,
    });
    setBusy(false);
    if (error) return setError(error.message);
    router.back();
  }

  return (
    <Screen hero={<Hero back eyebrow="Stakeholders" title="Add a stakeholder" />}>
      <ProjectPicker projects={projects} value={projectId} onChange={setProjectId} />
      <Field label="Name or organisation" value={name} onChangeText={setName} placeholder="e.g. Power utility" />
      <Field label="Role or interest" value={role} onChangeText={setRole} placeholder="e.g. Pole relocation" />
      <Choice label="Engagement level" value={level} onChange={setLevel} options={(Object.keys(LEVEL_LABEL) as StakeholderLevel[]).map((k) => ({ value: k, label: LEVEL_LABEL[k] }))} />
      <Field label="Phone (optional)" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
      <Field label="Email (optional)" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      <Field label="First follow-up (optional)" value={nextAction} onChangeText={setNextAction} placeholder="e.g. Confirm outage date" />
      <Field label="Follow-up date (YYYY-MM-DD)" value={nextDate} onChangeText={setNextDate} />
      <ErrorNote message={error} />
      <Button label="Save stakeholder" icon="check" onPress={save} loading={busy} disabled={!projectId || !name.trim()} />
    </Screen>
  );
}
