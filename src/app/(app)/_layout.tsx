import { Stack } from 'expo-router';
import { View } from 'react-native';

import { TabBar } from '@/components/ui';
import { C } from '@/lib/theme';

export default function AppLayout() {
  return (
    <View style={{ flex: 1, backgroundColor: C.ground }}>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.ground } }} />
      <TabBar />
    </View>
  );
}
