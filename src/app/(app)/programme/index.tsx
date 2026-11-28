import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { ProjectPicker } from '@/components/project-picker';
import { Button, Card, Empty, ErrorNote, Hero, Pill, Screen, SectionTitle, s } from '@/components/ui';
import { daysBetween, itemStatus, shortDate, type ItemStatus } from '@/lib/dates';
import { supabase } from '@/lib/supabase';
import { C, F, today } from '@/lib/theme';
import type { ProgrammeItem } from '@/lib/types';
import { must, useLoad } from '@/lib/use-load';
import { useProjects } from '@/lib/use-projects';

const BAR: Record<ItemStatus, string> = { done: C.okBar, behind: C.warnBar, on_track: C.ink, upcoming: '#9AA59F' };
const PILL: Record<ItemStatus, ['ok' | 'warn' | 'info' | 'gold', string]> = { done: ['ok', 'Done'], behind: ['warn', 'Behind'], on_track: ['info', 'On track'], upcoming: ['gold', 'Upcoming'] };

export default function Programme() {
  const { projects, projectId, setProjectId, project } = useProjects();
  const { data: items, error } = useLoad<ProgrammeItem[]>(async () => projectId
    ? must(await supabase.from('programme_items').select('*').eq('project_id', projectId).order('start_date').order('sort_order')) as ProgrammeItem[]
    : [], [], [projectId]);

  const now = today();
  const tasks = items.filter((i) => i.kind === 'task');
  const milestones = items.filter((i) => i.kind === 'milestone');
  const lo = items.length ? items.reduce((a, i) => (i.start_date < a ? i.start_date : a), items[0].start_date) : now;
  const hi = items.length ? items.reduce((a, i) => (i.end_date > a ? i.end_date : a), items[0].end_date) : now;
  const span = Math.max(1, daysBetween(lo, hi) + 1);
  const pos = (d: string) => (daysBetween(lo, d) / span) * 100;
  const behind = tasks.filter((t) => itemStatus(t.start_date, t.end_date, t.percent_complete, now) === 'behind').length;
  const overall = tasks.length ? Math.round(tasks.reduce((a, t) => a + t.percent_complete, 0) / tasks.length) : 0;
  const todayPos = now >= lo && now <= hi ? pos(now) : null;

  return (
    <Screen hero={
      <Hero back eyebrow="Programme" title={project?.name ?? 'Programme'}>
        <View style={{ flexDirection: 'row', backgroundColor: C.ink2, borderRadius: 20, paddingVertical: 16 }}>
          {[[`${overall}%`, 'Complete', C.cream], [String(tasks.length), 'Tasks', C.cream], [String(behind), 'Behind', behind ? C.gold : C.cream]].map(([v, l, col], i) => (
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
      <Button label="Add task or milestone" kind="gold" icon="add" disabled={!projectId} onPress={() => router.push({ pathname: '/programme/new', params: { project: projectId! } })} />

      {items.length === 0 ? <Empty title="No programme yet" body="Add the main tasks and milestones to see a Gantt chart and catch delays early." /> : (
        <>
          <SectionTitle>Gantt chart</SectionTitle>
          <Card style={{ gap: 12, paddingHorizontal: 14 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingLeft: 118 }}>
              <Text style={s.meta}>{shortDate(lo)}</Text>
              <Text style={s.meta}>{shortDate(hi)}</Text>
            </View>
            {tasks.map((t) => {
              const st = itemStatus(t.start_date, t.end_date, t.percent_complete, now);
              return (
                <Pressable key={t.id} accessibilityRole="button" accessibilityLabel={`${t.name}, ${t.percent_complete}% complete`} onPress={() => router.push(`/programme/${t.id}`)}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 32 }}>
                  <Text style={{ width: 108, fontFamily: F.semibold, fontSize: 12, color: C.text }} numberOfLines={2}>{t.name}</Text>
                  <View style={{ flex: 1, height: 22, backgroundColor: '#F2F0EA', borderRadius: 7 }}>
                    <View style={{ position: 'absolute', top: 4, height: 14, borderRadius: 7, left: `${pos(t.start_date)}%`, width: `${Math.max(3, ((daysBetween(t.start_date, t.end_date) + 1) / span) * 100)}%`, backgroundColor: BAR[st], opacity: 0.25 }} />
                    <View style={{ position: 'absolute', top: 4, height: 14, borderRadius: 7, left: `${pos(t.start_date)}%`, width: `${Math.max(3, ((daysBetween(t.start_date, t.end_date) + 1) / span) * 100 * (t.percent_complete / 100))}%`, backgroundColor: BAR[st] }} />
                    {todayPos !== null && <View style={{ position: 'absolute', top: -4, bottom: -4, left: `${todayPos}%`, width: 2, backgroundColor: C.bad, opacity: 0.6 }} />}
                  </View>
                </Pressable>
              );
            })}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14, borderTopWidth: 1, borderTopColor: C.divider, paddingTop: 10 }}>
              {[['Done', C.okBar], ['Behind', C.warnBar], ['On track', C.ink], ['Upcoming', '#9AA59F'], ['Today', C.bad]].map(([l, col]) => (
                <View key={l} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <View style={{ width: l === 'Today' ? 2 : 10, height: l === 'Today' ? 12 : 10, borderRadius: 3, backgroundColor: col }} />
                  <Text style={s.meta}>{l}</Text>
                </View>
              ))}
            </View>
          </Card>

          <SectionTitle>Tasks</SectionTitle>
          <Card style={{ paddingVertical: 4 }}>
            {tasks.map((t, i) => {
              const [tone, label] = PILL[itemStatus(t.start_date, t.end_date, t.percent_complete, now)];
              return (
                <Pressable key={t.id} onPress={() => router.push(`/programme/${t.id}`)} style={[s.rowLine, i === tasks.length - 1 && { borderBottomWidth: 0 }]}>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={s.value}>{t.name}</Text>
                    <Text style={s.meta}>{shortDate(t.start_date)} to {shortDate(t.end_date)} · {t.percent_complete}%</Text>
                  </View>
                  <Pill label={label} tone={tone} />
                </Pressable>
              );
            })}
          </Card>

          {milestones.length > 0 && (
            <>
              <SectionTitle>Milestones</SectionTitle>
              <Card style={{ paddingVertical: 4 }}>
                {milestones.map((m, i) => {
                  const done = m.percent_complete >= 100;
                  const late = !done && m.end_date < now;
                  return (
                    <Pressable key={m.id} onPress={() => router.push(`/programme/${m.id}`)} style={[s.rowLine, i === milestones.length - 1 && { borderBottomWidth: 0 }]}>
                      <View style={{ width: 12, height: 12, borderRadius: 2, transform: [{ rotate: '45deg' }], backgroundColor: done ? C.okBar : late ? C.bad : C.warnBar }} />
                      <View style={{ flex: 1, gap: 2 }}>
                        <Text style={s.value}>{m.name}</Text>
                        <Text style={s.meta}>Planned {shortDate(m.end_date)}</Text>
                      </View>
                      <Pill label={done ? 'Achieved' : late ? 'Overdue' : 'Planned'} tone={done ? 'ok' : late ? 'bad' : 'info'} />
                    </Pressable>
                  );
                })}
              </Card>
            </>
          )}
        </>
      )}
    </Screen>
  );
}
