import { router, usePathname, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { C, cardShadow, F } from '@/lib/theme';
import { Icon, type IconName } from './icon';

export function Screen({ children, hero, tabBar = true }: { children: ReactNode; hero?: ReactNode; tabBar?: boolean }) {
  return (
    <View style={{ flex: 1, backgroundColor: C.ground }}>
      <ScrollView contentContainerStyle={{ paddingBottom: tabBar ? 120 : 48 }} keyboardShouldPersistTaps="handled">
        {hero}
        <View style={{ paddingHorizontal: 20, paddingTop: 20, gap: 16 }}>{children}</View>
      </ScrollView>
    </View>
  );
}

export function Hero({ eyebrow, title, subtitle, back, right, children }: { eyebrow?: string; title: string; subtitle?: string; back?: boolean; right?: ReactNode; children?: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.hero, { paddingTop: insets.top + 18 }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        {back && (
          <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={s.heroBack}>
            <Icon name="back" color={C.cream} size={20} />
          </Pressable>
        )}
        <View style={{ flex: 1, gap: 4 }}>
          {eyebrow ? <Text style={s.eyebrow}>{eyebrow}</Text> : null}
          <Text style={s.heroTitle}>{title}</Text>
        </View>
        {right}
      </View>
      {subtitle ? <Text style={s.heroSub}>{subtitle}</Text> : null}
      {children}
    </View>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function SectionTitle({ children, action }: { children: string; action?: { label: string; onPress: () => void } }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 6 }}>
      <Text style={{ fontFamily: F.serif, fontSize: 26, color: C.text }}>{children}</Text>
      {action && (
        <Pressable onPress={action.onPress} hitSlop={12}>
          <Text style={{ fontFamily: F.bold, fontSize: 13, color: C.goldText }}>{action.label}</Text>
        </Pressable>
      )}
    </View>
  );
}

type BtnKind = 'dark' | 'gold' | 'outline';
export function Button({ label, onPress, kind = 'dark', icon, loading, disabled }: { label: string; onPress: () => void; kind?: BtnKind; icon?: IconName; loading?: boolean; disabled?: boolean }) {
  const bg = kind === 'dark' ? C.ink : kind === 'gold' ? C.gold : C.card;
  const fg = kind === 'dark' ? C.cream : C.ink;
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [s.btn, { backgroundColor: bg, borderWidth: kind === 'outline' ? 1 : 0, opacity: disabled ? 0.5 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
      {loading ? <ActivityIndicator color={fg} /> : (
        <>
          {icon && <Icon name={icon} color={kind === 'dark' ? C.gold : C.goldText} size={18} strokeWidth={2.2} />}
          <Text style={{ fontFamily: F.black, fontSize: 15, color: fg }}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}

export function Field({ label, ...props }: { label: string } & TextInputProps) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={s.label}>{label}</Text>
      <TextInput placeholderTextColor="#8C958F" style={[s.input, props.multiline && { height: 96, paddingTop: 12, textAlignVertical: 'top' }]} {...props} />
    </View>
  );
}

type Tone = 'ok' | 'warn' | 'bad' | 'info' | 'gold';
const TONES: Record<Tone, [string, string]> = {
  ok: [C.okBg, C.ok], warn: [C.warnBg, C.warn], bad: [C.badBg, C.bad], info: [C.infoBg, C.info], gold: [C.goldSoft, '#3D2A06'],
};
export function Pill({ label, tone = 'ok' }: { label: string; tone?: Tone }) {
  const [bg, fg] = TONES[tone];
  return (
    <View style={{ backgroundColor: bg, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, alignSelf: 'flex-start' }}>
      <Text style={{ fontFamily: F.bold, fontSize: 12, color: fg }}>{label}</Text>
    </View>
  );
}

export function Choice<T extends string>({ label, options, value, onChange }: { label?: string; options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <View style={{ gap: 8 }}>
      {label ? <Text style={s.label}>{label}</Text> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {options.map((o) => {
          const on = o.value === value;
          return (
            <Pressable key={o.value} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => onChange(o.value)}
              style={{ minHeight: 44, paddingHorizontal: 16, borderRadius: 999, justifyContent: 'center', backgroundColor: on ? C.ink : C.card, borderWidth: 1, borderColor: on ? C.ink : C.border }}>
              <Text style={{ fontFamily: F.bold, fontSize: 13, color: on ? C.goldLight : C.text }}>{o.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function Bar({ pct, color }: { pct: number; color: string }) {
  return (
    <View style={{ height: 6, backgroundColor: C.divider, borderRadius: 3, overflow: 'hidden' }}>
      <View style={{ height: 6, width: `${Math.max(0, Math.min(100, pct))}%`, backgroundColor: color, borderRadius: 3 }} />
    </View>
  );
}

export function Empty({ title, body }: { title: string; body: string }) {
  return (
    <Card style={{ alignItems: 'center', paddingVertical: 28, gap: 6 }}>
      <Text style={{ fontFamily: F.serif, fontSize: 22, color: C.text }}>{title}</Text>
      <Text style={{ fontFamily: F.regular, fontSize: 14, color: C.muted, textAlign: 'center' }}>{body}</Text>
    </Card>
  );
}

export function ErrorNote({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <View style={{ backgroundColor: C.badBg, borderRadius: 14, padding: 12 }}>
      <Text style={{ fontFamily: F.semibold, fontSize: 13, color: C.bad }}>{message}</Text>
    </View>
  );
}

const TABS: { href: Href; match: string; label: string; icon: IconName }[] = [
  { href: '/', match: '/', label: 'Home', icon: 'home' },
  { href: '/projects', match: '/projects', label: 'Projects', icon: 'projects' },
  { href: '/diary', match: '/diary', label: 'Diary', icon: 'diary' },
  { href: '/people', match: '/people', label: 'People', icon: 'people' },
];

export function TabBar() {
  const path = usePathname();
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.tabBar, { bottom: Math.max(insets.bottom, 12) + 4 }]}>
      {TABS.map((t) => {
        const on = t.match === '/' ? path === '/' : path.startsWith(t.match);
        return (
          <Pressable key={t.label} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => router.navigate(t.href)}
            style={[s.tab, on && { backgroundColor: C.ink3 }]}>
            <Icon name={t.icon} color={on ? C.goldLight : C.mutedOnDark} size={22} />
            <Text style={{ fontFamily: on ? F.bold : F.semibold, fontSize: 11, color: on ? C.goldLight : C.mutedOnDark }}>{t.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export const s = StyleSheet.create({
  hero: { backgroundColor: C.ink, paddingHorizontal: 22, paddingBottom: 24, borderBottomLeftRadius: 32, borderBottomRightRadius: 32, gap: 14 },
  heroBack: { width: 44, height: 44, borderRadius: 14, backgroundColor: C.ink2, alignItems: 'center', justifyContent: 'center' },
  eyebrow: { fontFamily: F.bold, fontSize: 12, letterSpacing: 1, textTransform: 'uppercase', color: C.gold },
  heroTitle: { fontFamily: F.serif, fontSize: 32, lineHeight: 36, color: C.cream },
  heroSub: { fontFamily: F.regular, fontSize: 14, color: C.mutedOnDark, lineHeight: 20 },
  card: { backgroundColor: C.card, borderRadius: 22, padding: 18, boxShadow: cardShadow },
  btn: { minHeight: 52, borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 18, borderColor: C.border },
  label: { fontFamily: F.bold, fontSize: 12, color: C.muted },
  input: { minHeight: 50, borderWidth: 1, borderColor: C.border, backgroundColor: C.field, borderRadius: 14, paddingHorizontal: 14, fontFamily: F.semibold, fontSize: 16, color: C.text },
  tabBar: { position: 'absolute', left: 16, right: 16, height: 68, padding: 8, gap: 4, backgroundColor: C.ink, borderRadius: 24, flexDirection: 'row', boxShadow: '0px 14px 34px rgba(15,26,23,0.30)' },
  tab: { flex: 1, borderRadius: 17, alignItems: 'center', justifyContent: 'center', gap: 3 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowLine: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.divider },
  name: { fontFamily: F.black, fontSize: 15, color: C.text },
  meta: { fontFamily: F.regular, fontSize: 12, color: C.muted },
  value: { fontFamily: F.bold, fontSize: 14, color: C.text },
  serifNum: { fontFamily: F.serif, fontSize: 28, color: C.text },
});
