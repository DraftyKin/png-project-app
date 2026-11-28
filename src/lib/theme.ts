// Design tokens shared by every screen: deep forest-black, warm ivory and gold.
export const C = {
  ink: '#0F1A17',
  ink2: '#1B2824',
  ink3: '#22332D',
  inkLine: '#2E3D38',
  ground: '#F5F4EF',
  card: '#FFFFFF',
  field: '#FAF9F5',
  text: '#121A17',
  textSoft: '#3E4944',
  muted: '#5B6660',
  mutedOnDark: '#A9B5AF',
  cream: '#F7F3EA',
  gold: '#E2B866',
  goldLight: '#F1D9A4',
  goldText: '#8A5F12',
  goldSoft: '#F3E6C8',
  border: '#DEDCD3',
  divider: '#ECEAE3',
  ok: '#1E5A43',
  okBg: '#DDF0E6',
  okBar: '#2E8A64',
  warn: '#7A4A0B',
  warnBg: '#FBEBD2',
  warnBar: '#C98A1B',
  bad: '#B3261E',
  badBg: '#FCE5E2',
  info: '#1D3A63',
  infoBg: '#E6ECF5',
};

export const F = {
  serif: 'InstrumentSerif_400Regular',
  regular: 'Manrope_400Regular',
  medium: 'Manrope_500Medium',
  semibold: 'Manrope_600SemiBold',
  bold: 'Manrope_700Bold',
  black: 'Manrope_800ExtraBold',
};

export const cardShadow = '0px 1px 2px rgba(15,26,23,0.04), 0px 10px 28px rgba(15,26,23,0.07)';

export const kina = (n: number | null | undefined) =>
  'K' + Math.round(Number(n ?? 0)).toLocaleString('en-AU');

export const today = () => new Date().toISOString().slice(0, 10);
