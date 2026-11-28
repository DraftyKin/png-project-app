import { Pressable, ScrollView, Text, View } from 'react-native';

import { C, F } from '@/lib/theme';
import type { Project } from '@/lib/types';
import { s } from './ui';

export function ProjectPicker({ projects, value, onChange }: { projects: Project[]; value: string | null; onChange: (id: string) => void }) {
  return (
    <View style={{ gap: 8 }}>
      <Text style={s.label}>Project</Text>
      {projects.length === 0 ? (
        <Text style={{ fontFamily: F.regular, fontSize: 14, color: C.muted }}>Create a project first.</Text>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {projects.map((p) => {
            const on = p.id === value;
            return (
              <Pressable key={p.id} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => onChange(p.id)}
                style={{ minHeight: 44, paddingHorizontal: 16, borderRadius: 999, justifyContent: 'center', backgroundColor: on ? C.ink : C.card, borderWidth: 1, borderColor: on ? C.ink : C.border }}>
                <Text style={{ fontFamily: F.bold, fontSize: 13, color: on ? C.goldLight : C.text }}>{p.name}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}
