import React, { useCallback, useState } from 'react';
import { Linking, Pressable, ScrollView, View } from 'react-native';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import { api, Booking, PAY_LABEL, STATUS_LABEL } from '../api/client';
import { useTheme } from '../theme/ThemeContext';
import { Btn, Card, Empty, Loader, SectionTitle, StatusPill, Txt, useToast } from '../ui/kit';
import { WorkHeader } from '../ui/WorkHeader';

export default function Job() {
  const nav = useNavigation<any>();
  const route = useRoute<any>();
  const { c } = useTheme();
  const toast = useToast();
  const id = route.params?.id;
  const [b, setB] = useState<Booking | null>(null);
  const [pay, setPay] = useState<any>(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState('');

  const load = useCallback(async () => {
    try {
      setErr('');
      const [bk, pm] = await Promise.all([api.booking(id), api.payment(id)]);
      setB(bk);
      setPay(pm);
    } catch (e: any) { setErr(e.message || 'مش قادرين نجيب الطلب.'); }
  }, [id]);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function act(status: string) {
    setBusy(status);
    try {
      await api.setStatus(id, status);
      toast.show('تم تحديث الطلب');
      await load();
    } catch (e: any) { toast.show(e.message || 'مش قادرين نحدّث الطلب', true); }
    finally { setBusy(''); }
  }

  async function confirmPay() {
    setBusy('pay');
    try {
      await api.confirmPayment(id, b?.final_price_egp ?? b?.total_egp ?? undefined);
      toast.show('أكدت استلام المبلغ');
      await load();
    } catch (e: any) { toast.show(e.message || 'مش قادرين نأكد الدفع', true); }
    finally { setBusy(''); }
  }

  if (err) return (<View style={{ flex: 1, backgroundColor: c.bg }}><WorkHeader title="تفاصيل الطلب" /><View style={{ padding: 16 }}><Empty icon="alert" title="الطلب مش موجود" text={err} actionLabel="رجوع" onAction={() => nav.goBack()} /></View></View>);
  if (!b) return (<View style={{ flex: 1, backgroundColor: c.bg }}><WorkHeader title="تفاصيل الطلب" /><Loader text="بنحمّل الطلب…" /></View>);

  const payStatus = pay?.status || b.payment_status || 'unpaid';

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <WorkHeader
        title={'طلب ' + (b.code || '')}
        subtitle={b.customer?.full_name || 'عميل'}
        right={<Pressable onPress={() => nav.goBack()}><Txt size={12.5} weight="bold" color="#FDBA74">رجوع</Txt></Pressable>}
      />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 30 }}>
        <Card style={{ gap: 8 }}>
          <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 8 }}>
            <Txt size={15} weight="bold" style={{ flex: 1 }}>حالة الطلب</Txt>
            <StatusPill label={STATUS_LABEL[b.status] || b.status} tone={b.status === 'done' ? 'ok' : b.status === 'cancelled' ? 'muted' : 'pending'} />
          </View>
          <Row k="اليوم" v={b.scheduled_date} />
          <Row k="الميعاد" v={b.scheduled_slot} />
          <Row k="السعر" v={(b.final_price_egp || b.total_egp || b.price_egp || 0) + ' ج.م'} />
          <Row k="طريقة الدفع" v={PAY_LABEL[b.payment_method || 'cash'] || b.payment_method || 'كاش'} />
        </Card>

        <Card style={{ gap: 8 }}>
          <SectionTitle icon="pin" title="مكان الشغل" />
          <Txt size={13}>{b.address || 'العنوان مش متسجل'}</Txt>
          {b.description ? <Txt size={12.5} color={c.textSecondary}>{b.description}</Txt> : null}
          {b.customer?.phone ? (
            <Btn label={'اتصل بـ ' + (b.customer.full_name || 'العميل')} size="sm" variant="outline" icon="phone" onPress={() => Linking.openURL('tel:' + b.customer?.phone)} />
          ) : null}
        </Card>

        {b.status === 'waiting' ? (
          <View style={{ flexDirection: 'row-reverse', gap: 8 }}>
            <Btn label="قبول الطلب" onPress={() => act('accepted')} loading={busy === 'accepted'} style={{ flex: 1 }} />
            <Btn label="اعتذار" variant="outline" onPress={() => act('cancelled')} disabled={!!busy} style={{ flex: 1 }} />
          </View>
        ) : null}
        {b.status === 'accepted' ? <Btn label="أنا في الطريق" onPress={() => act('on_the_way')} loading={busy === 'on_the_way'} /> : null}
        {b.status === 'on_the_way' ? <Btn label="خلصت الشغل" variant="navy" onPress={() => act('done')} loading={busy === 'done'} /> : null}

        {b.status === 'done' ? (
          <Card style={{ gap: 10 }}>
            <SectionTitle icon="cash" title="الدفع" />
            <Txt size={12.5} color={c.textSecondary}>
              {payStatus === 'confirmed' ? 'المبلغ اتأكد واستلمته.' : payStatus === 'claimed' ? 'العميل بيقول إنه حوّل. راجع التحويل وأكد الاستلام.' : 'العميل لسه ما دفعش. المبلغ: ' + (b.final_price_egp || b.total_egp || b.price_egp || 0) + ' ج.م'}
            </Txt>
            {payStatus !== 'confirmed' ? <Btn label="أكد استلام المبلغ" onPress={confirmPay} loading={busy === 'pay'} /> : null}
            {payStatus === 'confirmed' ? <StatusPill label="تم استلام المبلغ" tone="ok" /> : null}
          </Card>
        ) : null}

        {(b.events || []).length ? (
          <Card style={{ gap: 8 }}>
            <SectionTitle icon="clock" title="سجل الطلب" />
            {(b.events || []).map((e, i) => (
              <View key={i} style={{ flexDirection: 'row-reverse', justifyContent: 'space-between' }}>
                <Txt size={12} color={c.textSecondary}>{STATUS_LABEL[e.status] || e.status}</Txt>
                <Txt size={11.5} color={c.textSecondary}>{String(e.created_at).slice(0, 16).replace('T', ' ')}</Txt>
              </View>
            ))}
          </Card>
        ) : null}
      </ScrollView>
    </View>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  const { c } = useTheme();
  return (
    <View style={{ flexDirection: 'row-reverse', justifyContent: 'space-between' }}>
      <Txt size={12.5} color={c.textSecondary}>{k}</Txt>
      <Txt size={12.5} weight="bold">{v}</Txt>
    </View>
  );
}
