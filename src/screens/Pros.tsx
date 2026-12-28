import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { api, Craft, Worker } from '../api/client';
import { useTheme } from '../theme/ThemeContext';
import { Avatar, Btn, Card, Chip, Empty, Input, Loader, Stars, Txt } from '../ui/kit';
import { Screen } from '../ui/Screen';
import { Icon } from '../components/Icon';

type Sort = 'rate' | 'price' | 'jobs';

export default function Pros() {
  const nav = useNavigation<any>();
  const route = useRoute<any>();
  const { c } = useTheme();
  const [all, setAll] = useState<Worker[] | null>(null);
  const [crafts, setCrafts] = useState<Craft[]>([]);
  const [craft, setCraft] = useState<string>(route.params?.craft || '');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<Sort>('rate');
  const [err, setErr] = useState('');

  useEffect(() => {
    api.crafts().then(setCrafts).catch(() => {});
    api.workers({}).then(setAll).catch((e) => setErr(e.message));
  }, []);

  const list = useMemo(() => {
    let out = (all || []).filter((w) => {
      if (craft && w.craft?.slug !== craft) return false;
      if (!q.trim()) return true;
      const hay = [w.full_name, w.craft?.name_ar, w.area, w.governorate, w.headline].join(' ');
      return hay.indexOf(q.trim()) > -1;
    });
    if (sort === 'rate') out = out.slice().sort((a, b) => b.rating - a.rating);
    if (sort === 'price') out = out.slice().sort((a, b) => a.min_price_egp - b.min_price_egp);
    if (sort === 'jobs') out = out.slice().sort((a, b) => b.jobs_done - a.jobs_done);
    return out;
  }, [all, craft, q, sort]);

  return (
    <Screen title="الفنيين">
      <Input value={q} onChangeText={setQ} placeholder="ابحث باسم الفني أو المنطقة أو الخدمة" />
      <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8 }}>
        <Pressable onPress={() => setCraft('')}>
          <View style={{ backgroundColor: !craft ? c.primary : c.white, borderWidth: 1, borderColor: !craft ? c.primary : c.border, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999 }}>
            <Txt size={12.5} weight="bold" color={!craft ? '#FFFFFF' : c.text}>كل الأقسام</Txt>
          </View>
        </Pressable>
        {crafts.map((cr) => {
          const on = craft === cr.slug;
          return (
            <Pressable key={cr.id} onPress={() => setCraft(on ? '' : cr.slug)}>
              <View style={{ backgroundColor: on ? c.primary : c.white, borderWidth: 1, borderColor: on ? c.primary : c.border, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999 }}>
                <Txt size={12.5} weight="bold" color={on ? '#FFFFFF' : c.text}>{cr.name_ar}</Txt>
              </View>
            </Pressable>
          );
        })}
      </View>

      <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 8 }}>
        <Txt size={12} color={c.textSecondary}>{all ? 'متاح ' + list.length + ' فني' : 'بنجيب الفنيين…'}</Txt>
        <View style={{ flex: 1 }} />
        {([['rate', 'الأعلى تقييمًا'], ['price', 'الأرخص'], ['jobs', 'الأكتر شغلًا']] as [Sort, string][]).map(([k, l]) => (
          <Pressable key={k} onPress={() => setSort(k)}>
            <Txt size={11.5} weight="bold" color={sort === k ? c.primary : c.textSecondary}>{l}</Txt>
          </Pressable>
        ))}
      </View>

      {!all && !err ? <Loader text="بنجيب الفنيين المتاحين…" /> : null}
      {err ? <Empty icon="alert" title="مقدرناش نجيب الفنيين" text={err} /> : null}
      {all && !list.length ? (
        <Empty icon="search" title="مفيش فني بالمواصفات دي" text="جرّب تشيل بعض الفلاتر أو تغيّر القسم." actionLabel="امسح الفلاتر" onAction={() => { setQ(''); setCraft(''); }} />
      ) : null}

      {list.map((w) => (
        <Card key={w.id} style={{ gap: 10 }}>
          <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 12 }}>
            <Avatar name={w.full_name} slug={w.craft?.slug} size={50} available={w.is_available !== false} />
            <View style={{ flex: 1, gap: 3 }}>
              <Txt size={15} weight="bold">{w.full_name}</Txt>
              <Txt size={11.5} color={c.textSecondary}>{w.craft?.name_ar} · {w.area}، {w.governorate}</Txt>
              <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 5 }}>
                <Stars value={w.rating} />
                <Txt size={11} color={c.textSecondary}>{w.rating} ({w.rating_count} تقييم)</Txt>
              </View>
            </View>
          </View>
          <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 6 }}>
            {(w.services || []).slice(0, 3).map((s) => <Chip key={s.id} label={s.title_ar} />)}
            <Chip label={'خبرة ' + w.years_experience + ' سنة'} tone="muted" />
          </View>
          <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 8 }}>
            <View>
              <Txt size={14} weight="black" color={c.primaryDeep}>من {w.min_price_egp} ج.م</Txt>
              <Txt size={10} color={c.textSecondary}>للزيارة</Txt>
            </View>
            <View style={{ flex: 1 }} />
            <Btn label="التفاصيل" variant="navy" size="sm" onPress={() => nav.navigate('Pro', { id: w.id })} />
            <Btn label="احجز" size="sm" onPress={() => nav.navigate('Booking', { worker: w.id, craft: w.craft?.slug })} />
          </View>
        </Card>
      ))}
    </Screen>
  );
}
