import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { api, Booking, WorkerMe } from '../api/client';
import { useTheme } from '../theme/ThemeContext';
import { Btn, Card, Empty, Loader, Txt, useToast } from '../ui/kit';
import { StatusRail, WorkHeader } from '../ui/WorkHeader';

export default function Requests() {
  const nav = useNavigation<any>();
  const { c } = useTheme();
  const toast = useToast();
  const [me, setMe] = useState<WorkerMe | null>(null);
  const [list, setList] = useState<Booking[] | null>(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      setErr('');
      const [m, r] = await Promise.all([api.me(), api.requests()]);
      setMe(m);
      setList(r);
    } catch (e: any) {
      setErr(e.message || 'مش قادرين نجيب الطلبات.');
      setList([]);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function act(id: string, status: string) {
    setBusy(id);
    try {
      await api.setStatus(id, status);
      toast.show(status === 'accepted' ? 'قبلت الطلب، العميل اتبلغ' : 'اعتذرت عن الطلب');
      await load();
    } catch (e: any) {
      toast.show(e.message || 'مش قادرين نغيّر حالة الطلب', true);
    } finally {
      setBusy('');
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <WorkHeader
        title="الطلبات الجديدة"
        subtitle={me ? (me.worker ? me.worker.craft?.name_ar + ' · ' + me.worker.area : 'كمّل بياناتك عشان توصلك طلبات') : 'بنجهز حسابك'}
        stats={[
          { label: 'طلبات جديدة', value: me ? me.counts.waiting : '—' },
          { label: 'شغل جاري', value: me ? me.counts.active : '—' },
          { label: 'شغل مكتمل', value: me ? me.counts.done : '—', tone: 'light' },
        ]}
      />
      <ScrollView
        contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 96 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}
      >
        {!list && !err ? <Loader text="بنجيب الطلبات…" /> : null}
        {err ? <Empty icon="alert" title="مقدرناش نجيب الطلبات" text={err} actionLabel="جرّب تاني" onAction={load} /> : null}
        {list && !list.length && !err ? (
          <Empty icon="bell" title="مفيش طلبات جديدة دلوقتي" text="أول ما عميل يحجز معاك، الطلب يظهر هنا على طول. سيب التطبيق مفتوح واستقبل الإشعار." />
        ) : null}
        {(list || []).map((b) => (
          <Card key={b.id} style={{ padding: 0, overflow: 'hidden' }}>
            <View style={{ flexDirection: 'row-reverse' }}>
              <StatusRail status={b.status} />
              <View style={{ flex: 1, padding: 14, gap: 8 }}>
                <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 8 }}>
                  <Txt size={15} weight="bold" style={{ flex: 1 }}>{b.customer?.full_name || 'عميل'}</Txt>
                  <Txt size={12} weight="bold" color={c.primaryDeep}>{b.total_egp || b.price_egp} ج.م</Txt>
                </View>
                <Txt size={12} color={c.textSecondary}>{b.scheduled_date} · {b.scheduled_slot}</Txt>
                {b.address ? <Txt size={12} color={c.text}>{b.address}</Txt> : null}
                {b.description ? <Txt size={12} color={c.textSecondary} numberOfLines={2}>{b.description}</Txt> : null}
                <View style={{ flexDirection: 'row-reverse', gap: 8, marginTop: 4 }}>
                  <Btn label="قبول الطلب" size="sm" onPress={() => act(b.id, 'accepted')} loading={busy === b.id} style={{ flex: 1 }} />
                  <Btn label="اعتذار" size="sm" variant="outline" onPress={() => act(b.id, 'cancelled')} disabled={busy === b.id} style={{ flex: 1 }} />
                  <Btn label="تفاصيل" size="sm" variant="ghost" onPress={() => nav.navigate('Job', { id: b.id })} />
                </View>
              </View>
            </View>
          </Card>
        ))}
      </ScrollView>
    </View>
  );
}
