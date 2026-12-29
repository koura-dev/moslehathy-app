import React from 'react';
import { Image, Pressable, ScrollView, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { ThemeToggle, Txt } from './kit';
import { Icon } from '../components/Icon';

export function Header({ title, back, right }: { title?: string; back?: boolean; right?: React.ReactNode }) {
  const { c, scheme } = useTheme();
  const isDark = scheme === 'dark';
  const nav = useNavigation<any>();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{
        paddingTop: insets.top + 6,
        paddingBottom: 14,
        paddingHorizontal: 18,
        backgroundColor: c.white,
        borderBottomWidth: 1.2,
        borderBottomColor: isDark ? 'rgba(255, 255, 255, 0.08)' : c.border,
        shadowColor: isDark ? '#000000' : c.navy,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: isDark ? 0.3 : 0.04,
        shadowRadius: 10,
        elevation: 3,
      }}
    >
      <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 12 }}>
        {back ? (
          <Pressable
            onPress={() => nav.goBack()}
            hitSlop={10}
            style={({ pressed }) => [
              {
                width: 38,
                height: 38,
                borderRadius: 19,
                backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : c.bg,
                borderWidth: 1,
                borderColor: isDark ? 'rgba(255,255,255,0.12)' : c.border,
                alignItems: 'center',
                justifyContent: 'center',
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Icon name="arrow" size={18} color={c.text} />
          </Pressable>
        ) : (
          <Image
            source={isDark ? require('../../assets/img/logo-mark-dark.svg') : require('../../assets/img/logo-mark.png')}
            style={{ width: 46, height: 46 }}
            resizeMode="contain"
          />
        )}
        <Txt size={18} weight="black" style={{ flex: 1 }}>{title || 'المصلحتي'}</Txt>
        {right ?? <ThemeToggle compact />}
      </View>
    </View>
  );
}

export function Screen({ children, title, back, right, scroll = true, padded = true }: {
  children: React.ReactNode; title?: string; back?: boolean; right?: React.ReactNode; scroll?: boolean; padded?: boolean;
}) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const body = (
    <View style={{ padding: padded ? 16 : 0, gap: 16, paddingBottom: 28 }}>{children}</View>
  );
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Header title={title} back={back} right={right} />
      {scroll ? (
        <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 84 }} showsVerticalScrollIndicator={false}>
          {body}
        </ScrollView>
      ) : (
        <View style={{ flex: 1 }}>{body}</View>
      )}
    </View>
  );
}
