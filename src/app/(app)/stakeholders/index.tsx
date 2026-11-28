import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { ProjectPicker } from '@/components/project-picker';
import { Button, Card, Empty, ErrorNote, Hero, Pill, Screen, SectionTitle, s } from '@/components/ui';
import { daysBetween, shortDate } from '@/lib/dates';
import { supabase } from '@/lib/supabase';
import { C, cardShadow, F, today } from '@/lib/theme';
import { LEVEL_LABEL, type Stakeholder, type StakeholderLevel } from '@/lib/types';
import { must, useLoad } from '@/lib/use-load';
import { useProjects } from '@/lib/use-projects';

const LEVEL_TONE: Record<StakeholderLevel, 'bad' | 'warn' | 'info' | 'gold'> = { manage_closely: 'bad', keep_satisfied: 'warn', keep_informed: 'info', monitor: 'gold' };
const initials = (n: string) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('');

export default function Stakeholders() {
  const { projects, projectId, setProjectId, project } = useProjects();
  const { data: list, error } = useLoad<Stakeholder[]>(async () => projectId
    ? must(await supabase.from('stakeholders').select('*').eq('project_id', projectId).order('name')) as Stakeholder[]
    : [], [], [projectId]);

  const now = today();
  const due = list.filter((x) => x.next_action_date && x.next_action_date <= now).sort((a, b) => (a.next_action_date! < b.next_action_date! ? -1 : 1));

  return (
    <Screen hero={
      <Hero back eyebrow="Stakeholders" title={project?.name ?? 'Stakeholders'}>
        <View style={{ flexDirection: 'row', backgroundColor: C.ink2, borderRadius: 20, paddingVertical: 16 }}>
          {[[String(list.length), 'Stakeholders', C.cream], [String(due.length), 'Follow-ups due', due.length ? C.gold : C.cream]].map(([v, l, col], i) => (
            <View key={l} style={{ flex: 1, alignItems: 'center', gap: 2, borderLeftWidth: i ? 1 : 0, borderColor: C.inkLine }}>
              <Text style={{ fontFamily: F.serif, fontSize: 28, color: col }}>{v}</Text>
              <Text style={{ fontFamily: F.regular, fontSize: 12, color: C.mutedOnDark }}>{l}</Text>
            </View>
          ))}
        </View>
      </Hero>
    }>
      <ErrorNote message={error} />
      <ProjectPicker projects={projects} value={projectId} onChange={setProjectId} />
      <Button label="Add a stakeholder" kind="gold" icon="add" disabled={!projectId} onPress={() => router.push({ pathname: '/stakeholders/new', params: { project: projectId! } })} />

      {due.length > 0 && (
        <>
          <SectionTitle>Follow-ups due</SectionTitle>
          <Card style={{ paddingVertical: 4 }}>
            {due.map((x, i) => {
              const late = daysBetween(x.next_action_date!, now);
              return (
                <Pressable key={x.id} onPress={() => router.push(`/stakeholders/${x.id}`)} style={[s.rowLine, i === due.length - 1 && { borderBottomWidth: 0 }]}>
                  <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: late > 0 ? C.bad : C.warnBar }} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={s.value}>{x.next_action}</Text>
                    <Text style={s.meta}>{x.name} · {late > 0 ? `${late} day${late === 1 ? '' : 's'} overdue` : 'due today'}</Text>
                  </View>
                  <Text style={{ fontFamily: F.bold, fontSize: 13, color: C.goldText }}>Log</Text>
                </Pressable>
              );
            })}
          </Card>
        </>
      )}

      <SectionTitle>Engagement plan</SectionTitle>
      {list.length === 0 && !error && <Empty title="No stakeholders yet" body="Add the client, utilities, councillors and community groups you need to keep on side." />}
      {list.map((x) => (
        <Pressable key={x.id} onPress={() => router.push(`/stakeholders/${x.id}`)}
          style={({ pressed }) => ({ backgroundColor: C.card, borderRadius: 22, padding: 18, gap: 12, boxShadow: cardShadow, transform: [{ scale: pressed ? 0.98 : 1 }] })}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <View style={{ width: 48, height: 48, borderRadius: 16, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontFamily: F.serif, fontSize: 20, color: C.goldLight }}>{initials(x.name)}</Text>
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[s.name, { fontSize: 16 }]}>{x.name}</Text>
              {x.role ? <Text style={s.meta}>{x.role}</Text> : null}
            </View>
            <Pill label={LEVEL_LABEL[x.level]} tone={LEVEL_TONE[x.level]} />
          </View>
          <View style={{ flexDirection: 'row' }}>
            <View style={{ flex: 1 }}><Text style={s.meta}>Last contact</Text><Text style={s.value}>{x.last_contact_date ? shortDate(x.last_contact_date) : 'None yet'}</Text></View>
            <View style={{ flex: 1 }}><Text style={s.meta}>Next</Text><Text style={s.value} numberOfLines={1}>{x.next_action ? `${x.next_action}${x.next_action_date ? `, ${shortDate(x.next_action_date)}` : ''}` : '—'}</Text></View>
          </View>
        </Pressable>
      ))}
    </Screen>
  );
}
