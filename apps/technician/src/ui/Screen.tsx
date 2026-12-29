import React from 'react';
import { Image, Pressable, ScrollView, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { Txt } from './kit';
import { Icon } from '../components/Icon';

export function Header({ title, back, right }: { title?: string; back?: boolean; right?: React.ReactNode }) {
  const { c } = useTheme();
  const nav = useNavigation<any>();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: insets.top + 6, paddingBottom: 12, paddingHorizontal: 16, backgroundColor: c.white, borderBottomWidth: 1, borderBottomColor: c.border }}>
      <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 10 }}>
        {back ? (
          <Pressable onPress={() => nav.goBack()} hitSlop={10} style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="arrow" size={17} color={c.text} />
          </Pressable>
        ) : (
          <Image source={require('../../assets/img/logo-mark.png')} style={{ width: 32, height: 32 }} resizeMode="contain" />
        )}
        <Txt size={16} weight="bold" style={{ flex: 1 }}>{title || 'المصلحتي'}</Txt>
        {right}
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
    <View style={{ padding: padded ? 16 : 0, gap: 14, paddingBottom: 28 }}>{children}</View>
  );
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Header title={title} back={back} right={right} />
      {scroll ? (
        <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 24 }} showsVerticalScrollIndicator={false}>
          {body}
        </ScrollView>
      ) : (
        <View style={{ flex: 1 }}>{body}</View>
      )}
    </View>
  );
}
