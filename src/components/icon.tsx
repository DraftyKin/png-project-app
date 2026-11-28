import Svg, { Path } from 'react-native-svg';

const PATHS = {
  home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z',
  costs: 'M3 3v18h18 M7 15l4-4 3 3 5-6',
  programme: 'M3 5h18v16H3z M3 10h18 M8 3v4 M16 3v4',
  diary: 'M5 4h14v17H5z M9 4V2.5h6V4 M9 11h6 M9 15h4',
  risks: 'M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6Z M12 9v4 M12 16h.01',
  stakeholders: 'M12 2.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5Z M5 15.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5Z M19 15.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5Z M12 7.5v4 M12 11.5 6.5 16 M12 11.5l5.5 4.5',
  comms: 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z',
  people: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z M2.5 20a6.5 6.5 0 0 1 13 0 M16 4.5a3.5 3.5 0 0 1 0 7 M18 14a6.5 6.5 0 0 1 3.5 6',
  reports: 'M7 3h7l5 5v13H7z M14 3v5h5 M10 17v-3 M13 17v-5 M16 17v-2',
  projects: 'M3 7h18v13H3z M8 7V4h8v3 M3 12h18',
  add: 'M12 5v14 M5 12h14',
  back: 'm15 18-6-6 6-6',
  chevron: 'm9 18 6-6-6-6',
  check: 'M20 6 9 17l-5-5',
  alert: 'M12 9v4 M12 17h.01 M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z',
  logout: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4 M16 17l5-5-5-5 M21 12H9',
  grid: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M17.5 14v7 M14 17.5h7',
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 22, color = 'currentColor', strokeWidth = 2 }: { name: IconName; size?: number; color?: string; strokeWidth?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      <Path d={PATHS[name]} />
    </Svg>
  );
}
