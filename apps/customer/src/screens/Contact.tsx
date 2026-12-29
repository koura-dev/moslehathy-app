import React from 'react';
import { Linking, Pressable, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { CONTACT } from '../theme/tokens';
import { Btn, Card, SectionTitle, Txt } from '../ui/kit';
import { Screen } from '../ui/Screen';
import { Icon } from '../components/Icon';

export default function Contact() {
  const { c } = useTheme();
  return (
    <Screen title="تواصل معنا" back>
      <Txt size={20} weight="black">تواصل معنا</Txt>
      <Txt size={12.5} color={c.textSecondary}>عندك سؤال أو مشكلة في طلب؟ كلّمنا وهنرد عليك.</Txt>

      <View style={{ flexDirection: 'row-reverse', gap: 10 }}>
        <Card style={{ flex: 1, alignItems: 'center', gap: 6 }}>
          <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#25D366', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="chat" size={20} color="#FFFFFF" />
          </View>
          <Txt size={11.5} color={c.textSecondary} align="center">واتساب</Txt>
          <Txt size={13} weight="bold" align="center">{CONTACT.phoneLabel}</Txt>
        </Card>
        <Card style={{ flex: 1, alignItems: 'center', gap: 6 }}>
          <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: c.primaryLight, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="mail" size={20} color={c.primaryDeep} />
          </View>
          <Txt size={11.5} color={c.textSecondary} align="center">إيميل</Txt>
          <Txt size={11} weight="bold" align="center" style={{ lineHeight: 17 }}>{CONTACT.email}</Txt>
        </Card>
      </View>

      <Btn label="راسلنا على واتساب" icon="chat" onPress={() => Linking.openURL('https://wa.me/' + CONTACT.whatsapp)} />
      <Btn label="ابعت إيميل" variant="outline" icon="mail" onPress={() => Linking.openURL('mailto:' + CONTACT.email)} />

      <Card style={{ gap: 10 }}>
        <SectionTitle icon="pin" title="العنوان" />
        <Txt size={12.5} color={c.textSecondary}>{CONTACT.address}</Txt>
        <SectionTitle icon="clock" title="مواعيد الرد" />
        {CONTACT.hours.map((h) => (
          <Txt key={h} size={12.5} color={c.textSecondary}>{h}</Txt>
        ))}
      </Card>

      <Card style={{ backgroundColor: c.primaryLight, borderColor: c.roseBorder, flexDirection: 'row-reverse', alignItems: 'center', gap: 8 }}>
        <Icon name="info" size={16} color={c.onSoft} />
        <Txt size={12} color={c.onSoft} style={{ flex: 1 }}>{CONTACT.replyNote}</Txt>
      </Card>

      <Card style={{ gap: 8 }}>
        <SectionTitle icon="shield" title="الشروط والخصوصية" />
        <Pressable onPress={() => Linking.openURL('https://koura-dev.github.io/moslehathy/terms.html')}><Txt size={12.5} color={c.primary}>شروط الاستخدام</Txt></Pressable>
        <Pressable onPress={() => Linking.openURL('https://koura-dev.github.io/moslehathy/privacy.html')}><Txt size={12.5} color={c.primary}>سياسة الخصوصية</Txt></Pressable>
        <Pressable onPress={() => Linking.openURL('https://koura-dev.github.io/moslehathy/data-deletion.html')}><Txt size={12.5} color={c.primary}>حذف البيانات</Txt></Pressable>
      </Card>
    </Screen>
  );
}
