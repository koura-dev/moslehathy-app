import React, { useEffect, useState } from 'react';
import { Linking, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { api, Worker } from '../api/client';
import { useTheme } from '../theme/ThemeContext';
import { CONTACT, WEEKDAYS, iconOf } from '../theme/tokens';
import { Avatar, Btn, Card, Empty, Loader, SectionTitle, Stars, Txt } from '../ui/kit';
import { Screen } from '../ui/Screen';
import { Icon } from '../components/Icon';

export default function Pro() {
  const nav = useNavigation<any>();
  const route = useRoute<any>();
  const { c } = useTheme();
  const [w, setW] = useState<Worker | null>(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    api.worker(route.params?.id).then(setW).catch((e) => setErr(e.message));
  }, [route.params?.id]);

  if (err) return <Screen title="الفني" back><Empty icon="alert" title="الفني مش موجود" text={err} /></Screen>;
  if (!w) return <Screen title="الفني" back><Loader text="بنحمّل بيانات الفني…" /></Screen>;

  return (
    <Screen title="بيانات الفني" back>
      <Card style={{ gap: 12, alignItems: 'center', paddingTop: 18 }}>
        <Avatar name={w.full_name} slug={w.craft?.slug} size={78} available={w.is_available !== false} />
        <View style={{ alignItems: 'center', gap: 4 }}>
          <Txt size={19} weight="black" align="center">{w.full_name}</Txt>
          <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 6 }}>
            <Icon name={iconOf(w.craft)} size={13} color={c.textSecondary} />
            <Txt size={12} color={c.textSecondary}>{w.craft?.name_ar} · {w.area}، {w.governorate}</Txt>
          </View>
          <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 5 }}>
            <Stars value={w.rating} />
            <Txt size={11.5} color={c.textSecondary}>{w.rating} ({w.rating_count} تقييم)</Txt>
          </View>
          {w.headline ? <Txt size={12.5} color={c.textSecondary} align="center">{w.headline}</Txt> : null}
        </View>
        <View style={{ flexDirection: 'row-reverse', gap: 8, width: '100%' }}>
          <Btn label={'احجز مع ' + String(w.full_name).split(' ')[0]} onPress={() => nav.navigate('Booking', { worker: w.id, craft: w.craft?.slug })} style={{ flex: 1 }} />
          <Btn label="واتساب" variant="outline" icon="chat" onPress={() => Linking.openURL('https://wa.me/' + CONTACT.whatsapp)} style={{ flex: 1 }} />
        </View>
      </Card>

      <View style={{ flexDirection: 'row-reverse', gap: 10 }}>
        {[[String(w.rating), 'التقييم'], [String(w.jobs_done), 'شغلانة مكتملة'], [w.years_experience + ' سنة', 'خبرة']].map(([n, l]) => (
          <Card key={l} style={{ flex: 1, alignItems: 'center', padding: 12, gap: 2 }}>
            <Txt size={16} weight="black" color={c.primaryDeep} align="center">{n}</Txt>
            <Txt size={10.5} color={c.textSecondary} align="center">{l}</Txt>
          </Card>
        ))}
      </View>

      <Card style={{ gap: 8 }}>
        <SectionTitle icon="info" title="نبذة" />
        <Txt size={12.5} color={c.textSecondary}>{w.bio || '—'}</Txt>
      </Card>

      {(w.services || []).length ? (
        <Card style={{ gap: 10 }}>
          <SectionTitle icon="card" title="خدماته وأسعارها" />
          {(w.services || []).map((s) => (
            <View key={s.id} style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 8, borderBottomWidth: 1, borderBottomColor: c.border, paddingBottom: 7 }}>
              <Icon name="check" size={14} color={c.success} />
              <Txt size={12.5} style={{ flex: 1 }}>{s.title_ar}</Txt>
              <Txt size={12.5} weight="bold" color={c.primaryDeep}>{s.price_egp} ج.م</Txt>
            </View>
          ))}
        </Card>
      ) : null}

      {(w.portfolio || []).length ? (
        <Card style={{ gap: 10 }}>
          <SectionTitle icon="grid" title="نماذج من شغله" />
          <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8 }}>
            {(w.portfolio || []).map((p, i) => (
              <View key={p.id} style={{ width: '31%', aspectRatio: 1, borderRadius: 12, backgroundColor: c.softTint, borderWidth: 1, borderColor: c.roseBorder, alignItems: 'center', justifyContent: 'center', gap: 4, padding: 6 }}>
                <Icon name={iconOf(w.craft)} size={20} color={c.primaryDeep} />
                <Txt size={9.5} color={c.textSecondary} align="center" numberOfLines={2}>{p.caption || 'شغل منفذ'}</Txt>
              </View>
            ))}
          </View>
        </Card>
      ) : null}

      {(w.reviews || []).length ? (
        <Card style={{ gap: 10 }}>
          <SectionTitle icon="star" title="تقييمات العملاء" />
          {(w.reviews || []).map((r, i) => (
            <View key={i} style={{ gap: 3, borderBottomWidth: i === (w.reviews || []).length - 1 ? 0 : 1, borderBottomColor: c.border, paddingBottom: 8 }}>
              <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 6 }}>
                <Txt size={12.5} weight="bold">{r.customer_name || 'عميل'}</Txt>
                <Stars value={r.rating} />
              </View>
              {r.comment ? <Txt size={12} color={c.textSecondary}>{r.comment}</Txt> : null}
            </View>
          ))}
        </Card>
      ) : null}

      <Card style={{ gap: 8 }}>
        <SectionTitle icon="card" title="السعر" />
        {[['سعر الزيارة', w.min_price_egp + ' ج.م'], ['الدفع', 'كاش بعد إتمام الشغل'], ['الإلغاء', 'مجاني قبل 3 ساعات']].map(([k, v]) => (
          <View key={k} style={{ flexDirection: 'row-reverse', justifyContent: 'space-between' }}>
            <Txt size={12} color={c.textSecondary}>{k}</Txt>
            <Txt size={12.5} weight="bold">{v}</Txt>
          </View>
        ))}
        {(w.availability || []).length ? (
          <>
            <SectionTitle icon="calendar" title="مواعيد العمل" />
            {(w.availability || []).slice(0, 6).map((a, i) => (
              <View key={i} style={{ flexDirection: 'row-reverse', justifyContent: 'space-between' }}>
                <Txt size={12} color={c.textSecondary}>{WEEKDAYS[a.weekday]}</Txt>
                <Txt size={12}>{a.start_time} — {a.end_time}</Txt>
              </View>
            ))}
          </>
        ) : null}
        <Btn label="احجز الميعاد" onPress={() => nav.navigate('Booking', { worker: w.id, craft: w.craft?.slug })} />
      </Card>
    </Screen>
  );
}
