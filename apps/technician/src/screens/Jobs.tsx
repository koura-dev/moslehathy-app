import React, { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { api, Booking, STATUS_LABEL } from '../api/client';
import { useTheme } from '../theme/ThemeContext';
import { Btn, Card, Empty, Loader, StatusPill, Txt, useToast } from '../ui/kit';
import { StatusRail, WorkHeader } from '../ui/WorkHeader';

export default function Jobs() {
  const nav = useNavigation<any>();
  const { c } = useTheme();
  const toast = useToast();
  const [list, setList] = useState<Booking[] | null>(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try { setErr(''); setList(await api.jobs()); }
    catch (e: any) { setErr(e.message || 'مش قادرين نجيب الشغل.'); setList([]); }
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function act(id: string, status: string) {
    setBusy(id);
    try {
      await api.setStatus(id, status);
      toast.show(status === 'on_the_way' ? 'العميل عرف إنك في الطريق' : 'علّمت الشغل كمنتهي');
      await load();
    } catch (e: any) {
      toast.show(e.message || 'مش قادرين نحدّث الطلب', true);
    } finally { setBusy(''); }
  }

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <WorkHeader title="شغلي" subtitle="الطلبات اللي قبلتها واللي في الطريق" />
      <ScrollView
        contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 96 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}
      >
        {!list && !err ? <Loader text="بنجيب شغلك…" /> : null}
        {err ? <Empty icon="alert" title="مقدرناش نجيب الشغل" text={err} actionLabel="جرّب تاني" onAction={load} /> : null}
        {list && !list.length && !err ? (
          <Empty icon="wrench" title="مفيش شغل جاري" text="الطلبات اللي تقبلها تظهر هنا لحد ما تخلصها." actionLabel="شوف الطلبات الجديدة" onAction={() => nav.navigate('Requests')} />
        ) : null}
        {(list || []).map((b) => (
          <Card key={b.id} style={{ padding: 0, overflow: 'hidden' }}>
            <View style={{ flexDirection: 'row-reverse' }}>
              <StatusRail status={b.status} />
              <View style={{ flex: 1, padding: 14, gap: 8 }}>
                <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 8 }}>
                  <Txt size={15} weight="bold" style={{ flex: 1 }}>{b.customer?.full_name || 'عميل'}</Txt>
                  <StatusPill label={STATUS_LABEL[b.status] || b.status} tone={b.status === 'accepted' ? 'pending' : 'ok'} />
                </View>
                <Txt size={12} color={c.textSecondary}>{b.scheduled_date} · {b.scheduled_slot}</Txt>
                {b.address ? <Txt size={12} color={c.text}>{b.address}</Txt> : null}
                {b.customer?.phone ? <Txt size={12} weight="bold" color={c.primaryDeep}>اتصل بالعميل: {b.customer.phone}</Txt> : null}
                <View style={{ flexDirection: 'row-reverse', gap: 8, marginTop: 4 }}>
                  {b.status === 'accepted' ? (
                    <Btn label="أنا في الطريق" size="sm" onPress={() => act(b.id, 'on_the_way')} loading={busy === b.id} style={{ flex: 1 }} />
                  ) : (
                    <Btn label="خلصت الشغل" size="sm" onPress={() => act(b.id, 'done')} loading={busy === b.id} style={{ flex: 1 }} />
                  )}
                  <Btn label="التفاصيل" size="sm" variant="outline" onPress={() => nav.navigate('Job', { id: b.id })} style={{ flex: 1 }} />
                </View>
              </View>
            </View>
          </Card>
        ))}
      </ScrollView>
    </View>
  );
}
