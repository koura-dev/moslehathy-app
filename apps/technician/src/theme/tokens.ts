// Design tokens 2027 aligned with official logo branding (#F97316 Wrench Orange + #1E2C45 to #0B1220 Logo Midnight Navy)
export type ThemeName = 'light' | 'dark';

export type Palette = {
  primary: string; primaryDark: string; primaryDeep: string; primaryGlow: string;
  teal: string; tealLight: string; tealDeep: string;
  navy: string; navySoft: string; navyCard: string;
  primaryLight: string; softTint: string; roseBorder: string; border: string;
  bg: string; white: string; onPrimary: string; onSoft: string;
  text: string; textSecondary: string; textMuted: string;
  success: string; successBg: string; successText: string;
  shadow: string;
};

export const light: Palette = {
  primary: '#F97316', primaryDark: '#EA580C', primaryDeep: '#C2410C', primaryGlow: 'rgba(249, 115, 22, 0.28)',
  teal: '#059669', tealLight: '#ECFDF5', tealDeep: '#047857',
  navy: '#0F172A', navySoft: '#1E2C45', navyCard: '#1E293B',
  primaryLight: '#FFF7ED', softTint: '#FFEDD5', roseBorder: '#FED7AA', border: '#E2E8F0',
  bg: '#F8FAFC', white: '#FFFFFF', onPrimary: '#FFFFFF', onSoft: '#C2410C',
  text: '#0F172A', textSecondary: '#64748B', textMuted: '#94A3B8',
  success: '#059669', successBg: '#ECFDF5', successText: '#047857',
  shadow: 'rgba(15, 23, 42, 0.08)',
};

export const dark: Palette = {
  primary: '#F97316', primaryDark: '#EA580C', primaryDeep: '#C2410C', primaryGlow: 'rgba(249, 115, 22, 0.45)',
  teal: '#10B981', tealLight: 'rgba(16,185,129,0.16)', tealDeep: '#34D399',
  navy: '#0B1220', navySoft: '#17233A', navyCard: '#131C2E',
  primaryLight: 'rgba(249,115,22,0.15)', softTint: '#17243B', roseBorder: 'rgba(249, 115, 22, 0.3)', border: 'rgba(255, 255, 255, 0.09)',
  bg: '#0B1220', white: '#131C2E', onPrimary: '#FFFFFF', onSoft: '#FFC39A',
  text: '#F8FAFC', textSecondary: '#94A3B8', textMuted: '#64748B',
  success: '#10B981', successBg: 'rgba(16,185,129,0.16)', successText: '#34D399',
  shadow: 'rgba(0, 0, 0, 0.5)',
};

export const radius = { sm: 12, md: 18, lg: 26, xl: 34, pill: 999 };

export const font = {
  regular: 'Tajawal',
  medium: 'Tajawal-Medium',
  bold: 'Tajawal-Bold',
  black: 'Tajawal-Black',
};

export const craftTone: Record<string, [string, string]> = {
  sabaka: ['#EFF6FF', '#1D4ED8'],
  kahraba: ['#FFF7ED', '#C2410C'],
  takyeef: ['#F0FDFA', '#0F766E'],
  nagara: ['#FEF3C7', '#B45309'],
  dehanat: ['#F5F3FF', '#6D28D9'],
  aluminum: ['#F1F5F9', '#334155'],
  mahara: ['#FEF2F2', '#B91C1C'],
  tanzif: ['#ECFDF5', '#047857'],
};

export function tone(slug?: string | null): [string, string] {
  return craftTone[slug || ''] || ['#F1F5F9', '#334155'];
}

export const craftIcon: Record<string, string> = {
  sabaka: 'sabaka', pipe: 'sabaka', plumb: 'sabaka',
  kahraba: 'kahraba', bolt: 'kahraba', elec: 'kahraba',
  takyeef: 'takyeef', ac: 'takyeef',
  nagara: 'nagara', saw: 'nagara', carp: 'nagara',
  dehanat: 'dehanat', roller: 'dehanat', paint: 'dehanat',
  aluminum: 'aluminum', window: 'aluminum', alu: 'aluminum',
  mahara: 'mahara', trowel: 'mahara', plaster: 'mahara',
  tanzif: 'tanzif', sparkle: 'tanzif', clean: 'tanzif',
};

export function iconOf(craft?: { icon?: string; slug?: string } | string | null): string {
  if (!craft) return 'wrench';
  const rawKey = typeof craft === 'string' ? craft : (craft.slug || craft.icon);
  if (!rawKey) return 'wrench';
  return craftIcon[rawKey] || rawKey;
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

export const KOURA_URL = 'https://koura.top';
export const SUPPORT_EMAIL = 'koura.software@gmail.com';
export const PRIVACY_URL = 'https://koura.top/moslehathy/privacy';
export const TERMS_URL = 'https://koura.top/moslehathy/terms';
