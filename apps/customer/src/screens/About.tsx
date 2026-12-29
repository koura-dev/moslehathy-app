import React from 'react';
import { Image, Linking, Pressable, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { Card, Txt } from '../ui/kit';
import { Screen } from '../ui/Screen';
import { KOURA_URL, SUPPORT_EMAIL, PRIVACY_URL, TERMS_URL } from '../theme/tokens';

export default function About({ appName }: { appName: string }) {
  const { c } = useTheme();
  return (
    <Screen title="عن التطبيق" back>
      <Card style={{ alignItems: 'center', gap: 10, paddingVertical: 22 }}>
        <Image source={require('../../assets/brand/koura-mark.png')} style={{ width: 120, height: 69 }} resizeMode="contain" />
        <Txt size={16} weight="black" align="center">KOURA</Txt>
        <Txt size={12} color={c.textSecondary} align="center">تم تطوير هذا التطبيق بواسطة KOURA</Txt>
        <Pressable onPress={() => Linking.openURL(KOURA_URL)}>
          <Txt size={13} weight="bold" color={c.primaryDeep} align="center">koura.top</Txt>
        </Pressable>
      </Card>

      <Card style={{ gap: 10 }}>
        <Txt size={14} weight="bold">{appName}</Txt>
        <Txt size={12} color={c.textSecondary}>الإصدار 1.0.0</Txt>
        <Row label="سياسة الخصوصية" onPress={() => Linking.openURL(PRIVACY_URL)} />
        <Row label="شروط الاستخدام" onPress={() => Linking.openURL(TERMS_URL)} />
        <Row label="الدعم" onPress={() => Linking.openURL('mailto:' + SUPPORT_EMAIL)} value={SUPPORT_EMAIL} />
        <Row label="موقع الشركة" onPress={() => Linking.openURL(KOURA_URL)} value="koura.top" />
      </Card>

      <Txt size={11} color={c.textSecondary} align="center">© 2026 KOURA — كل الحقوق محفوظة</Txt>
    </Screen>
  );
}

function Row({ label, value, onPress }: { label: string; value?: string; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <Pressable onPress={onPress}>
      <View style={{ flexDirection: 'row-reverse', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: c.border }}>
        <Txt size={12.5} weight="bold">{label}</Txt>
        <Txt size={12} color={c.primaryDeep}>{value || 'فتح'}</Txt>
      </View>
    </Pressable>
  );
}
