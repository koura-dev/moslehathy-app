import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { api, Craft, Worker } from '../api/client';
import { useAuth } from '../store/auth';
import { useTheme } from '../theme/ThemeContext';
import { SLOTS, WEEKDAYS } from '../theme/tokens';
import { Btn, Card, Field, Input, Loader, SectionTitle, Txt, useToast } from '../ui/kit';
import { Screen } from '../ui/Screen';

function nextDays(n = 7) {
  const out: { iso: string; label: string; sub: string }[] = [];
  for (let i = 0; i < n; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const iso = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    out.push({ iso, label: i === 0 ? 'النهاردة' : i === 1 ? 'بكرة' : WEEKDAYS[d.getDay()], sub: d.getDate() + '/' + (d.getMonth() + 1) });
  }
  return out;
}

export default function Booking() {
  const nav = useNavigation<any>();
  const route = useRoute<any>();
  const { c } = useTheme();
  const { user } = useAuth();
  const toast = useToast();
  const [crafts, setCrafts] = useState<Craft[]>([]);
  const [workers, setWorkers] = useState<Worker[] | null>(null);
  const [craft, setCraft] = useState<string>(route.params?.craft || '');
  const [workerId, setWorkerId] = useState<string>(route.params?.worker || '');
  const [date, setDate] = useState('');
  const [slot, setSlot] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.crafts().then(setCrafts).catch(() => {});
    api.workers({}).then((ws) => {
      setWorkers(ws);
      if (route.params?.worker) {
        const w = ws.find((x) => x.id === route.params.worker);
        if (w) setCraft(w.craft?.slug || '');
      }
    }).catch((e) => toast.show(e.message, true));
  }, []);

  const chosen = useMemo(() => (workers || []).find((w) => w.id === workerId) || null, [workers, workerId]);
  const listWorkers = useMemo(() => (workers || []).filter((w) => !craft || w.craft?.slug === craft), [workers, craft]);
  const craftName = crafts.find((x) => x.slug === craft)?.name_ar || '—';
  const price = chosen ? chosen.min_price_egp : 0;

  const submit = async () => {
    if (!user) {
      toast.show('لازم تسجل دخول الأول', true);
      nav.navigate('Login');
      return;
    }
    const e: Record<string, string> = {};
    if (!date) e.date = 'اختار اليوم';
    if (!slot) e.slot = 'اختار الميعاد';
    if (address.trim().length < 8) e.address = 'اكتب العنوان بالتفصيل (شارع، رقم عمارة، دور)';
    if (!chosen) e.worker = 'اختار الفني الأول';
    setErrs(e);
    if (Object.keys(e).length) { toast.show('كمّل البيانات الناقصة', true); return; }
    setBusy(true);
    try {
      const b = await api.createBooking({ worker_id: chosen!.id, address_text: address.trim(), scheduled_date: date, scheduled_slot: slot, description: notes.trim() });
      toast.show('تم استلام طلبك ' + b.code);
      nav.navigate('Orders');
    } catch (err: any) {
      toast.show(err.message || 'مقدرناش نحجز', true);
    } finally {
      setBusy(false);
    }
  };

  if (!workers) return <Screen title="احجز خدمة" back><Loader text="بنجهز الحجز…" /></Screen>;

  return (
    <Screen title="احجز خدمة" back>
      <Txt size={20} weight="black">احجز خدمة</Txt>
      <Txt size={12.5} color={c.textSecondary}>اختار القسم والفني، حدد الميعاد، وسيب الباقي علينا.</Txt>

      <Card style={{ gap: 12 }}>
        <SectionTitle icon="wrench" title="الخدمة والفني" />
        <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8 }}>
          {crafts.map((cr) => {
            const on = craft === cr.slug;
            return (
              <Pressable key={cr.id} onPress={() => { setCraft(cr.slug); setWorkerId(''); }}>
                <View style={{ backgroundColor: on ? c.primary : c.bg, borderWidth: 1, borderColor: on ? c.primary : c.border, paddingHorizontal: 13, paddingVertical: 8, borderRadius: 999 }}>
                  <Txt size={12} weight="bold" color={on ? '#FFFFFF' : c.text}>{cr.name_ar}</Txt>
                </View>
              </Pressable>
            );
          })}
        </View>
        <View style={{ gap: 8 }}>
          <Pressable onPress={() => setWorkerId('')}>
            <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 8, borderWidth: 1, borderColor: !workerId ? c.primary : c.border, borderRadius: 10, padding: 11, backgroundColor: !workerId ? c.primaryLight : c.bg }}>
              <Txt size={13} weight={!workerId ? 'bold' : 'regular'} style={{ flex: 1 }}>أي فني متاح</Txt>
              {!workerId ? <Txt size={11} color={c.onSoft}>مختار</Txt> : null}
            </View>
          </Pressable>
          {listWorkers.map((w) => {
            const on = workerId === w.id;
            return (
              <Pressable key={w.id} onPress={() => setWorkerId(w.id)}>
                <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 8, borderWidth: 1, borderColor: on ? c.primary : c.border, borderRadius: 10, padding: 11, backgroundColor: on ? c.primaryLight : c.bg }}>
                  <Txt size={13} weight={on ? 'bold' : 'regular'} style={{ flex: 1 }}>{w.full_name} — {w.craft?.name_ar}</Txt>
                  <Txt size={12} weight="bold" color={c.primaryDeep}>من {w.min_price_egp} ج.م</Txt>
                </View>
              </Pressable>
            );
          })}
        </View>
        {errs.worker ? <Txt size={11.5} color="#DC2626">{errs.worker}</Txt> : null}
      </Card>

      <Card style={{ gap: 12 }}>
        <SectionTitle icon="calendar" title="الميعاد" />
        <Field label="اختار اليوم" error={errs.date}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ flexDirection: 'row-reverse', gap: 8 }}>
            {nextDays().map((d) => {
              const on = date === d.iso;
              return (
                <Pressable key={d.iso} onPress={() => { setDate(d.iso); setErrs((p) => ({ ...p, date: '' })); }}>
                  <View style={{ width: 72, alignItems: 'center', gap: 2, paddingVertical: 9, borderRadius: 10, borderWidth: 1, borderColor: on ? c.primary : c.border, backgroundColor: on ? c.primary : c.bg }}>
                    <Txt size={11.5} weight="bold" color={on ? '#FFFFFF' : c.text} align="center">{d.label}</Txt>
                    <Txt size={11} color={on ? '#FFFFFF' : c.textSecondary} align="center">{d.sub}</Txt>
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>
        </Field>
        <Field label="اختار الساعة" error={errs.slot}>
          <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8 }}>
            {SLOTS.map((s) => {
              const on = slot === s;
              return (
                <Pressable key={s} onPress={() => { setSlot(s); setErrs((p) => ({ ...p, slot: '' })); }} style={{ width: '31%' }}>
                  <View style={{ paddingVertical: 9, borderRadius: 10, borderWidth: 1, borderColor: on ? c.primary : c.border, backgroundColor: on ? c.primary : c.bg, alignItems: 'center' }}>
                    <Txt size={11.5} weight="bold" color={on ? '#FFFFFF' : c.text} align="center">{s.replace('-', ' — ')}</Txt>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </Field>
      </Card>

      <Card style={{ gap: 12 }}>
        <SectionTitle icon="pin" title="العنوان" />
        <Field label="العنوان بالتفصيل" error={errs.address}>
          <Input value={address} onChangeText={(v) => { setAddress(v); setErrs((p) => ({ ...p, address: '' })); }} placeholder="مثال: 12 شارع مصطفى النحاس، عمارة 5، الدور 3، شقة 7 — مدينة نصر" multiline numberOfLines={3} invalid={!!errs.address} style={{ minHeight: 78, textAlignVertical: 'top' }} />
        </Field>
        <Field label="ملاحظات للفني" hint="(اختياري)">
          <Input value={notes} onChangeText={setNotes} placeholder="مثال: السخان بيسرب من تحت، الدور الخامس فيه أسانسير" multiline numberOfLines={3} style={{ minHeight: 68, textAlignVertical: 'top' }} />
        </Field>
      </Card>

      <Card style={{ gap: 10 }}>
        <SectionTitle icon="card" title="ملخص الطلب" />
        {[['الخدمة', craftName], ['الفني', chosen ? chosen.full_name : 'أي فني متاح'], ['اليوم', date || '—'], ['الميعاد', slot ? slot.replace('-', ' — ') : '—']].map(([k, v]) => (
          <View key={k} style={{ flexDirection: 'row-reverse', justifyContent: 'space-between' }}>
            <Txt size={12} color={c.textSecondary}>{k}</Txt>
            <Txt size={12.5} weight="bold">{v}</Txt>
          </View>
        ))}
        <View style={{ height: 1, backgroundColor: c.border }} />
        <View style={{ flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center' }}>
          <Txt size={13} weight="bold">سعر الزيارة</Txt>
          <Txt size={16} weight="black" color={c.primaryDeep}>{price} ج.م</Txt>
        </View>
        <Txt size={11} color={c.textSecondary}>الدفع كاش بعد إتمام الشغل. مفيش أي دفع أونلاين، والإلغاء مجاني قبل 3 ساعات من الميعاد.</Txt>
        <Btn label="تأكيد الحجز" onPress={submit} loading={busy} />
      </Card>
    </Screen>
  );
}
