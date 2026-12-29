import React, { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { api, Craft } from '../api/client';
import { useTheme } from '../theme/ThemeContext';
import { iconOf, tone } from '../theme/tokens';
import { Btn, Card, Loader, Txt } from '../ui/kit';
import { Screen } from '../ui/Screen';
import { Icon } from '../components/Icon';

export default function Services() {
  const nav = useNavigation<any>();
  const { c } = useTheme();
  const [crafts, setCrafts] = useState<Craft[] | null>(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    api.crafts().then(setCrafts).catch((e) => setErr(e.message));
  }, []);

  return (
    <Screen title="الخدمات">
      <Txt size={20} weight="black">الخدمات المتاحة</Txt>
      <Txt size={12.5} color={c.textSecondary}>اختار القسم اللي محتاجه، شوف الفنيين وأسعارهم، واحجز في دقيقة.</Txt>
      {!crafts && !err ? <Loader /> : null}
      {err ? <Card><Txt size={13} color={c.textSecondary}>مشكلة في الاتصال: {err}</Txt></Card> : null}
      {(crafts || []).map((cr) => {
        const [bg, fg] = tone(cr.slug);
        return (
          <Pressable key={cr.id} onPress={() => nav.navigate('Pros', { craft: cr.slug })}>
            <Card style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 13 }}>
              <View style={{ width: 48, height: 48, borderRadius: 16, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={iconOf(cr)} size={24} color={fg} />
              </View>
              <View style={{ flex: 1, gap: 3 }}>
                <Txt size={15} weight="bold">{cr.name_ar}</Txt>
                <Txt size={11.5} color={c.textSecondary}>{cr.tagline_ar}</Txt>
                <Txt size={12} weight="bold" color={c.primaryDeep}>يبدأ من {cr.min_price_egp} ج.م</Txt>
              </View>
              <Icon name="arrow" size={16} color={c.textSecondary} />
            </Card>
          </Pressable>
        );
      })}
      <Card style={{ backgroundColor: c.navy, borderColor: c.navy, gap: 10 }}>
        <Txt size={15} weight="bold" color="#FFFFFF">محتاج صنايعي دلوقتي؟</Txt>
        <Txt size={12} color="rgba(255,255,255,0.75)">اختار الخدمة وحدد الميعاد والفني يوصلك.</Txt>
        <Btn label="اطلب صنايعي" onPress={() => nav.navigate('Pros')} />
      </Card>
    </Screen>
  );
}
