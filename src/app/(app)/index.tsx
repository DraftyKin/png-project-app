import { router, type Href } from 'expo-router';
import { Alert, Pressable, Text, View } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { Button, ErrorNote, Hero, Screen, s } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { C, F, kina, today } from '@/lib/theme';
import { itemStatus } from '@/lib/dates';
import { must, useLoad } from '@/lib/use-load';

type Stats = { projects: number; budget: number; spent: number; diariesToday: number; people: number; behind: number; highRisks: number; followUps: number };

export default function CommandCentre() {
  const { company, fullName, signOut } = useAuth();
  const { data, error } = useLoad<Stats>(async () => {
    const now = today();
    const [p, c, d, t, pi, r, st] = await Promise.all([
      supabase.from('projects').select('id, budget').eq('status', 'active'),
      supabase.from('costs').select('amount'),
      supabase.from('diary_entries').select('id').eq('entry_date', now),
      supabase.from('team_members').select('id'),
      supabase.from('programme_items').select('start_date, end_date, percent_complete').eq('kind', 'task').lt('percent_complete', 100),
      supabase.from('risks').select('id').eq('status', 'open').eq('rating', 'high'),
      supabase.from('stakeholders').select('id').lte('next_action_date', now),
    ]);
    const items = must(pi) as { start_date: string; end_date: string; percent_complete: number }[];
    const projects = must(p) as { id: string; budget: number | null }[];
    return {
      projects: projects.length,
      budget: projects.reduce((a, r) => a + Number(r.budget ?? 0), 0),
      spent: (must(c) as { amount: number }[]).reduce((a, r) => a + Number(r.amount), 0),
      diariesToday: (must(d) as unknown[]).length,
      people: (must(t) as unknown[]).length,
      behind: items.filter((i) => itemStatus(i.start_date, i.end_date, i.percent_complete, now) === 'behind').length,
      highRisks: (must(r) as unknown[]).length,
      followUps: (must(st) as unknown[]).length,
    };
  }, { projects: 0, budget: 0, spent: 0, diariesToday: 0, people: 0, behind: 0, highRisks: 0, followUps: 0 });

  const used = data.budget > 0 ? Math.round((data.spent / data.budget) * 100) : 0;
  const soon = (name: string) => Alert.alert(name, `${name} arrives in a later phase of the build.`);

  const tiles: { label: string; stat: string; icon: IconName; href?: Href; tone?: string; live: boolean }[] = [
    { label: 'Projects', stat: `${data.projects} active`, icon: 'projects', href: '/projects', live: true },
    { label: 'Site diary', stat: data.diariesToday ? `${data.diariesToday} today` : 'None today', icon: 'diary', href: '/diary', tone: data.diariesToday ? C.okBar : C.gold, live: true },
    { label: 'Costs', stat: data.budget ? `${used}% of budget` : kina(data.spent), icon: 'costs', href: '/costs', tone: used >= 80 ? C.gold : undefined, live: true },
    { label: 'People', stat: `${data.people} on file`, icon: 'people', href: '/people', live: true },
    { label: 'Programme', stat: data.behind ? `${data.behind} task${data.behind === 1 ? '' : 's'} behind` : 'On track', icon: 'programme', href: '/programme', tone: data.behind ? C.gold : '#6FD0A6', live: true },
    { label: 'Risks', stat: data.highRisks ? `${data.highRisks} high` : 'No high risks', icon: 'risks', href: '/risks', tone: data.highRisks ? '#FF9D90' : '#6FD0A6', live: true },
    { label: 'Stakeholders', stat: data.followUps ? `${data.followUps} follow-up${data.followUps === 1 ? '' : 's'}` : 'All up to date', icon: 'stakeholders', href: '/stakeholders', tone: data.followUps ? C.gold : undefined, live: true },
    { label: 'Comms', stat: 'Phase 3', icon: 'comms', live: false },
    { label: 'Reports', stat: 'Phase 5', icon: 'reports', live: false },
  ];

  return (
    <Screen
      hero={
        <Hero eyebrow="Command centre" title={`Welcome, ${fullName?.split(' ')[0] ?? 'there'}`} subtitle={company?.name}
          right={
            <Pressable accessibilityRole="button" accessibilityLabel="Sign out" onPress={signOut} style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: C.ink2, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="logout" color={C.goldLight} size={20} />
            </Pressable>
          }>
          <View style={{ flexDirection: 'row', backgroundColor: C.ink2, borderRadius: 20, paddingVertical: 16 }}>
            {[
              [String(data.projects), 'Active jobs'],
              [data.budget ? `${used}%` : '—', 'Budget used'],
              [String(data.diariesToday), 'Diaries today'],
            ].map(([v, l], i) => (
              <View key={l} style={{ flex: 1, alignItems: 'center', gap: 2, borderLeftWidth: i ? 1 : 0, borderColor: C.inkLine }}>
                <Text style={{ fontFamily: F.serif, fontSize: 30, color: C.cream }}>{v}</Text>
                <Text style={{ fontFamily: F.regular, fontSize: 12, color: C.mutedOnDark }}>{l}</Text>
              </View>
            ))}
          </View>
        </Hero>
      }>
      <ErrorNote message={error} />
      <Button label="New site diary entry" kind="gold" icon="add" onPress={() => router.push('/diary/new')} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {tiles.map((t) => (
          <Pressable key={t.label} accessibilityRole="button" accessibilityLabel={`${t.label}, ${t.stat}`}
            onPress={() => (t.href ? router.push(t.href) : soon(t.label))}
            style={({ pressed }) => ({ width: '31%', height: 124, borderRadius: 22, padding: 12, justifyContent: 'space-between', backgroundColor: C.ink, opacity: t.live ? 1 : 0.55, transform: [{ scale: pressed ? 0.96 : 1 }], boxShadow: '0px 10px 24px rgba(15,26,23,0.16)' })}>
            <View style={{ width: 40, height: 40, borderRadius: 13, backgroundColor: C.ink2, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name={t.icon} color={C.gold} size={21} />
            </View>
            <View style={{ gap: 2 }}>
              <Text style={{ fontFamily: F.black, fontSize: 12, color: C.cream }} numberOfLines={1}>{t.label}</Text>
              <Text style={{ fontFamily: F.semibold, fontSize: 11, color: t.tone ?? C.mutedOnDark }} numberOfLines={1}>{t.stat}</Text>
            </View>
          </Pressable>
        ))}
      </View>
      <Text style={[s.meta, { textAlign: 'center' }]}>Faded tiles are coming next: WhatsApp and email comms (phase 3) and milestone reports (phase 5).</Text>
    </Screen>
  );
}
