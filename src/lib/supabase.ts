import { createClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

import { DEFAULT_SUPABASE_PUBLISHABLE_KEY, DEFAULT_SUPABASE_URL } from './config';

// Native apps keep the login session in expo-sqlite's localStorage; the web build uses the browser's.
if (Platform.OS !== 'web') {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('expo-sqlite/localStorage/install');
}

// Tidy common copy-paste slips: quotes, spaces, a trailing /rest/v1/ on the URL.
const clean = (v: string | undefined) => (v ?? '').trim().replace(/^["']|["']$/g, '').trim();
const envUrl = clean(process.env.EXPO_PUBLIC_SUPABASE_URL).replace(/\/rest\/v1\/?$/, '').replace(/\/+$/, '');
const envKey = clean(process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY) || clean(process.env.EXPO_PUBLIC_SUPABASE_KEY) || clean(process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY);

const looksReal = (u: string, k: string) => /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(u) && k.length > 20 && !/your-|YOUR-/.test(u + k);
const useEnv = looksReal(envUrl, envKey);

const url = useEnv ? envUrl : DEFAULT_SUPABASE_URL;
const key = useEnv ? envKey : DEFAULT_SUPABASE_PUBLISHABLE_KEY;

export const isConfigured = looksReal(url, key);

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
