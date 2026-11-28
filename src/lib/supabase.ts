import { createClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

// Native apps keep the login session in expo-sqlite's localStorage; the web build uses the browser's.
if (Platform.OS !== 'web') {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('expo-sqlite/localStorage/install');
}

const url = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '';

export const isConfigured = url.startsWith('https://') && key.length > 20;

export const supabase = createClient(isConfigured ? url : 'https://placeholder.supabase.co', isConfigured ? key : 'placeholder-key', {
  auth: {
    storage: typeof localStorage !== 'undefined' ? localStorage : undefined,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}
