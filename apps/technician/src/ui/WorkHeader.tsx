import React from 'react';
import { Image, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { ThemeToggle, Txt } from './kit';

export function WorkHeader({ title, subtitle, stats, right }: {
  title: string;
  subtitle?: string;
  stats?: { label: string; value: string | number; tone?: 'primary' | 'light' }[];
  right?: React.ReactNode;
}) {
  const { c, scheme } = useTheme();
  const isDark = scheme === 'dark';
  const insets = useSafeAreaInsets();
  const topPadding = Math.max(insets.top, 24) + 12;

  return (
    <View
      style={{
        backgroundColor: isDark ? '#070C18' : '#0F172A',
        paddingHorizontal: 18,
        paddingTop: topPadding,
        paddingBottom: 20,
        borderBottomLeftRadius: 32,
        borderBottomRightRadius: 32,
        borderBottomWidth: 1.5,
        borderBottomColor: 'rgba(249, 115, 22, 0.25)',
        gap: 16,
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.35,
        shadowRadius: 16,
        elevation: 8,
      }}
    >
      <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 12 }}>
        <Image
          source={isDark ? require('../../assets/img/logo-mark-dark.svg') : require('../../assets/img/logo-mark.png')}
          style={{ width: 48, height: 48 }}
          resizeMode="contain"
        />
        <View style={{ flex: 1 }}>
          <Txt size={19} weight="black" color="#FFFFFF">{title}</Txt>
          {subtitle ? <Txt size={12.5} color="#94A3B8">{subtitle}</Txt> : null}
        </View>
        {right ?? <ThemeToggle compact onDarkHeader />}
      </View>
      {stats && stats.length ? (
        <View style={{ flexDirection: 'row-reverse', gap: 10 }}>
          {stats.map((s) => (
            <View
              key={s.label}
              style={{
                flex: 1,
                backgroundColor: 'rgba(255, 255, 255, 0.07)',
                borderRadius: 20,
                paddingVertical: 12,
                alignItems: 'center',
                gap: 2,
                borderWidth: 1.2,
                borderColor: s.tone === 'primary' ? 'rgba(249, 115, 22, 0.4)' : 'rgba(255, 255, 255, 0.12)',
              }}
            >
              <Txt size={19} weight="black" color={s.tone === 'light' ? '#FFFFFF' : '#FDBA74'} align="center">{String(s.value)}</Txt>
              <Txt size={10.5} color="#94A3B8" align="center" weight="medium">{s.label}</Txt>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

export function StatusRail({ status }: { status: string }) {
  const map: Record<string, string> = {
    waiting: '#F97316', accepted: '#2563EB', on_the_way: '#0EA5A4', done: '#10B981', cancelled: '#94A3B8',
  };
  return <View style={{ width: 5, borderRadius: 4, backgroundColor: map[status] || '#94A3B8' }} />;
}
