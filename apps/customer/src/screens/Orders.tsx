import React, { useCallback, useState } from 'react';
import { View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { api, Booking } from '../api/client';
import { useAuth } from '../store/auth';
import { useTheme } from '../theme/ThemeContext';
import { FLOW, STATUS, iconOf } from '../theme/tokens';
import { Btn, Card, Empty, Loader, SectionTitle, StatusPill, Stars, Txt, useToast } from '../ui/kit';
import { Screen } from '../ui/Screen';
import { Icon } from '../components/Icon';

export default function Orders() {
  const nav = useNavigation<any>();
  const { c } = useTheme();
  const { user, ready } = useAuth();
  const toast = useToast();
  const [list, setList] = useState<Booking[] | null>(null);
  const [err, setErr] = useState('');

  const load = useCallback(() => {
    if (!user) { setList([]); return; }
    setErr('');
    api.bookings().then(setList).catch((e) => { setErr(e.message); setList([]); });
  }, [user]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const cancel = async (b: Booking) => {
    try {
      await api.setBookingStatus(b.id, 'cancelled');
      toast.show('تم إلغاء الطلب ' + b.code);
      load();
    } catch (e: any) {
      toast.show(e.message || 'مقدرناش نلغي', true);
    }
  };

  if (!ready) return <Screen title="طلباتي"><Loader text="بنجهز حسابك…" /></Screen>;
  if (!user) {
    return (
      <Screen title="طلباتي">
        <Empty icon="user" title="لازم تسجل دخول" text="ادخل على حسابك عشان تشوف طلباتك وتتابع حالتها." actionLabel="تسجيل الدخول" onAction={() => nav.navigate('Login')} />
      </Screen>
    );
  }

  return (
    <Screen title="طلباتي">
      <Txt size={20} weight="black">طلباتي</Txt>
      {!list && !err ? <Loader text="بنجيب طلباتك…" /> : null}
      {list && !list.length ? (
        <Empty icon="list" title="مفيش طلبات لسه" text="اختار الخدمة اللي محتاجها واحجز فني، وطلبك هيظهر هنا مع حالته." actionLabel="اطلب صنايعي" onAction={() => nav.navigate('Pros')} />
      ) : null}
      {err ? <Empty icon="alert" title="مقدرناش نجيب طلباتك" text={err} actionLabel="حاول تاني" onAction={load} /> : null}

      {(list || []).map((b) => {
        const craftLabel = typeof b.worker?.craft === 'string' ? b.worker?.craft : (b.worker?.craft as any)?.name_ar;
        const st = STATUS[b.status] || { label: b.status, tone: 'pending' as const };
        const idx = FLOW.indexOf(b.status);
        const rated = b.review && b.review.rating;
        return (
          <Card key={b.id} style={{ gap: 12 }}>
            <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 10 }}>
              <View style={{ width: 36, height: 36, borderRadius: 13, backgroundColor: c.primaryLight, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={iconOf(typeof b.worker?.craft === 'string' ? null : (b.worker?.craft as any))} size={18} color={c.primaryDeep} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Txt size={13.5} weight="bold">{craftLabel || 'خدمة'} — {b.code}</Txt>
                <Txt size={11} color={c.textSecondary}>اتعمل في {new Date(b.created_at).toLocaleDateString('ar-EG-u-nu-latn')}</Txt>
              </View>
              <StatusPill label={st.label} tone={st.tone} />
            </View>

            <View style={{ flexDirection: 'row-reverse', alignItems: 'flex-start', justifyContent: 'space-between' }}>
              {FLOW.map((s, i) => {
                const done = b.status !== 'cancelled' && i <= idx;
                return (
                  <View key={s} style={{ alignItems: 'center', gap: 5, flex: 1 }}>
                    <View style={{ width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: done ? c.primary : c.bg, borderWidth: 1, borderColor: done ? c.primary : c.border }}>
                      <Icon name={done ? 'check' : 'clock'} size={12} color={done ? '#FFFFFF' : c.textSecondary} />
                    </View>
                    <Txt size={9.5} color={done ? c.text : c.textSecondary} align="center">{STATUS[s].label}</Txt>
                  </View>
                );
              })}
            </View>

            <View style={{ gap: 6 }}>
              {[['الفني', b.worker?.full_name || 'أي فني متاح'], ['الميعاد', b.scheduled_date + ' — ' + String(b.scheduled_slot).replace('-', ' — ')], ['العنوان', b.address || '—'], ['السعر', (b.price_egp ?? 0) + ' ج.م']].map(([k, v]) => (
                <View key={k} style={{ flexDirection: 'row-reverse', gap: 8 }}>
                  <Txt size={11.5} color={c.textSecondary} style={{ minWidth: 62 }}>{k}</Txt>
                  <Txt size={11.5} style={{ flex: 1 }}>{v}</Txt>
                </View>
              ))}
            </View>

            {rated ? (
              <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 6 }}>
                <Txt size={11.5} color={c.textSecondary}>تقييمك:</Txt>
                <Stars value={rated} />
              </View>
            ) : null}

            <View style={{ flexDirection: 'row-reverse', gap: 8, flexWrap: 'wrap' }}>
              <Btn label="احجز تاني" variant="navy" size="sm" onPress={() => nav.navigate('Booking', { worker: b.worker?.id })} />
              {b.status === 'done' ? <Btn label="الدفع" size="sm" onPress={() => nav.navigate('Payment', { id: b.id })} /> : null}
              {b.status === 'done' && !rated ? <Btn label="قيّم الشغل" size="sm" onPress={() => nav.navigate('Review', { id: b.id, code: b.code })} /> : null}
              {b.status === 'waiting' || b.status === 'accepted' ? (
                <Btn label="إلغاء الطلب" variant="outline" size="sm" onPress={() => cancel(b)} />
              ) : null}
            </View>
          </Card>
        );
      })}
    </Screen>
  );
}
