import React, { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { api, Booking, STATUS_LABEL } from '../api/client';
import { useTheme } from '../theme/ThemeContext';
import { Card, Empty, Loader, StatusPill, Txt } from '../ui/kit';
import { StatusRail, WorkHeader } from '../ui/WorkHeader';

export default function History() {
  const nav = useNavigation<any>();
  const { c } = useTheme();
  const [list, setList] = useState<Booking[] | null>(null);
  const [err, setErr] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try { setErr(''); setList(await api.history()); }
    catch (e: any) { setErr(e.message || 'مش قادرين نجيب الأرشيف.'); setList([]); }
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const done = (list || []).filter((b) => b.status === 'done');
  const total = done.reduce((s, b) => s + Number(b.final_price_egp || b.total_egp || b.price_egp || 0), 0);

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <WorkHeader
        title="الأرشيف"
        subtitle="الشغل اللي خلصته"
        stats={[{ label: 'شغل مكتمل', value: done.length }, { label: 'إجمالي اللي استلمته', value: total + ' ج.م', tone: 'light' }]}
      />
      <ScrollView
        contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 96 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}
      >
        {!list && !err ? <Loader text="بنجيب الأرشيف…" /> : null}
        {err ? <Empty icon="alert" title="مقدرناش نجيب الأرشيف" text={err} actionLabel="جرّب تاني" onAction={load} /> : null}
        {list && !list.length && !err ? <Empty icon="receipt" title="الأرشيف فاضي" text="كل شغلانه تخلصها هتتسجل هنا بفلوسها وتقييم العميل." /> : null}
        {(list || []).map((b) => (
          <Card key={b.id} style={{ padding: 0, overflow: 'hidden' }}>
            <View style={{ flexDirection: 'row-reverse' }}>
              <StatusRail status={b.status} />
              <View style={{ flex: 1, padding: 14, gap: 6 }}>
                <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 8 }}>
                  <Txt size={14} weight="bold" style={{ flex: 1 }}>{b.customer?.full_name || 'عميل'}</Txt>
                  <StatusPill label={STATUS_LABEL[b.status] || b.status} tone={b.status === 'done' ? 'ok' : 'muted'} />
                </View>
                <Txt size={12} color={c.textSecondary}>{b.scheduled_date} · {b.scheduled_slot}</Txt>
                <View style={{ flexDirection: 'row-reverse', justifyContent: 'space-between' }}>
                  <Txt size={12.5} weight="bold" color={c.primaryDeep}>{b.final_price_egp || b.total_egp || b.price_egp} ج.م</Txt>
                  {b.review ? <Txt size={12} color={c.textSecondary}>تقييم العميل: {b.review.rating}/5</Txt> : null}
                </View>
              </View>
            </View>
          </Card>
        ))}
      </ScrollView>
    </View>
  );
}
