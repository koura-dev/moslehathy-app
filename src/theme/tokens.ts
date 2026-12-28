// Design tokens lifted from the moslehathy website (assets/theme.css + assets/app.js)
export type ThemeName = 'light' | 'dark';

export type Palette = {
  primary: string; primaryDark: string; primaryDeep: string;
  navy: string; navySoft: string;
  primaryLight: string; softTint: string; roseBorder: string; border: string;
  bg: string; white: string; onPrimary: string; onSoft: string;
  text: string; textSecondary: string;
  success: string; successBg: string; successText: string;
  shadow: string;
};

export const light: Palette = {
  primary: '#F97316', primaryDark: '#EA580C', primaryDeep: '#C2410C',
  navy: '#0F172A', navySoft: '#17233A',
  primaryLight: '#FFF3E9', softTint: '#FFFBF7', roseBorder: '#F6DBC6', border: '#ECE8E3',
  bg: '#FAF8F6', white: '#FFFFFF', onPrimary: '#FFFFFF', onSoft: '#B4520B',
  text: '#1B2230', textSecondary: '#6B7280',
  success: '#16A36A', successBg: '#E3F6EC', successText: '#0F7A4B',
  shadow: 'rgba(15, 23, 42, 0.14)',
};

export const dark: Palette = {
  primary: '#F97316', primaryDark: '#EA580C', primaryDeep: '#C2410C',
  navy: '#060C17', navySoft: '#101A2B',
  primaryLight: 'rgba(249,115,22,0.14)', softTint: '#101A2B',
  roseBorder: 'rgba(255,255,255,0.14)', border: 'rgba(255,255,255,0.12)',
  bg: '#0B1220', white: '#141D2F', onPrimary: '#FFFFFF', onSoft: '#FFC39A',
  text: '#F1F4FA', textSecondary: '#B0BACB',
  success: '#16A36A', successBg: 'rgba(22,163,106,0.16)', successText: '#4ADE80',
  shadow: 'rgba(0,0,0,0.45)',
};

export const radius = { sm: 10, md: 16, lg: 24, pill: 999 };

export const font = {
  regular: 'Tajawal',
  medium: 'Tajawal-Medium',
  bold: 'Tajawal-Bold',
  black: 'Tajawal-Black',
};

export const craftTone: Record<string, [string, string]> = {
  sabaka: ['#DBEAFE', '#1D4ED8'],
  kahraba: ['#FFEDD5', '#C2410C'],
  takyeef: ['#CCFBF1', '#0F766E'],
  nagara: ['#FDE8D7', '#9A3412'],
  dehanat: ['#EDE9FE', '#6D28D9'],
  aluminum: ['#E2E8F0', '#334155'],
  mahara: ['#FEE2E2', '#B91C1C'],
  tanzif: ['#DCFCE7', '#15803D'],
};

export function tone(slug?: string | null): [string, string] {
  return craftTone[slug || ''] || ['#E8EDF5', '#1E293B'];
}

export const craftIcon: Record<string, string> = {
  pipe: 'plumb', bolt: 'elec', ac: 'ac', saw: 'carp',
  roller: 'paint', window: 'alu', trowel: 'plaster', sparkle: 'clean',
};

export function iconOf(craft?: { icon?: string } | string | null): string {
  if (!craft) return 'wrench';
  const key = typeof craft === 'string' ? craft : craft.icon;
  return (key && craftIcon[key]) || key || 'wrench';
}

export const WEEKDAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

export const SLOTS = ['09:00-11:00', '11:00-13:00', '13:00-15:00', '15:00-17:00', '17:00-19:00', '19:00-21:00'];

export const STATUS: Record<string, { label: string; tone: 'pending' | 'ok' | 'muted' }> = {
  waiting: { label: 'قيد المراجعة', tone: 'pending' },
  accepted: { label: 'مقبول', tone: 'pending' },
  on_the_way: { label: 'في الطريق', tone: 'pending' },
  done: { label: 'مكتمل', tone: 'ok' },
  cancelled: { label: 'ملغي', tone: 'muted' },
};

export const FLOW = ['waiting', 'accepted', 'on_the_way', 'done'];

export const CONTACT = {
  whatsapp: '201145237482',
  phoneLabel: '01145237482',
  email: 'support@elmoslehathy.com',
  address: 'القاهرة، مصر',
  hours: ['السبت — الخميس: 9 صباحاً حتى 9 مساءً', 'الجمعة: 2 مساءً حتى 9 مساءً'],
  replyNote: 'متوسط الرد على واتساب: أقل من 15 دقيقة',
};
