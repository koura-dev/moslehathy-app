import React, { useCallback, useState } from 'react';
import { Image, Pressable, RefreshControl, ScrollView, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { api, PAY_LABEL, WorkerMe } from '../api/client';
import { useTheme } from '../theme/ThemeContext';
import { AvailabilitySwitch, Btn, Card, Empty, Field, Input, Loader, SectionTitle, ThemeToggle, Txt, useToast } from '../ui/kit';
import { WorkHeader } from '../ui/WorkHeader';
import { RegionPickerModal } from '../ui/RegionPickerModal';
import { useAuth } from '../store/auth';
import { Icon } from '../components/Icon';

const METHODS = ['vodafone_cash', 'orange_cash', 'etisalat_cash', 'instapay'];

export default function Profile() {
  const nav = useNavigation<any>();
  const { c, scheme } = useTheme();
  const toast = useToast();
  const { signOut } = useAuth();
  const [me, setMe] = useState<WorkerMe | null>(null);
  const [err, setErr] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [edit, setEdit] = useState(false);
  const [headline, setHeadline] = useState('');
  const [price, setPrice] = useState('');
  const [area, setArea] = useState('');
  const [gov, setGov] = useState('القاهرة');
  const [num, setNum] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState('');
  const [regionModal, setRegionModal] = useState(false);

  const load = useCallback(async () => {
    try {
      setErr('');
      const m = await api.me();
      setMe(m);
      setHeadline(m.worker?.headline || '');
      setPrice(String(m.worker?.min_price_egp ?? ''));
      setArea(m.worker?.area || '');
      setGov(m.worker?.governorate || 'القاهرة');
      const map: Record<string, string> = {};
      (m.payment_methods || []).forEach((p) => { map[p.method] = p.number || ''; });
      setNum(map);
    } catch (e: any) { setErr(e.message || 'مش قادرين نجيب حسابك.'); }
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function save() {
    setBusy('save');
    try {
      await api.saveProfile({ headline, area, governorate: gov, min_price_egp: Number(price) || 0 });
      toast.show('تم حفظ بياناتك');
      setEdit(false);
      await load();
    } catch (e: any) { toast.show(e.message || 'مش قادرين نحفظ', true); }
    finally { setBusy(''); }
  }

  async function toggleAvailable(v: boolean) {
    setBusy('avail');
    try { await api.saveProfile({ is_available: v }); await load(); }
    catch (e: any) { toast.show(e.message || 'مش قادرين نحدّث الحالة', true); }
    finally { setBusy(''); }
  }

  async function saveMethod(m: string) {
    const v = (num[m] || '').trim();
    if (!v) { toast.show('اكتب رقم المحفظة الأول', true); return; }
    setBusy(m);
    try { await api.setPaymentMethod(m, v, me?.worker?.full_name); toast.show('تم حفظ ' + PAY_LABEL[m]); await load(); }
    catch (e: any) { toast.show(e.message || 'مش قادرين نحفظ الرقم', true); }
    finally { setBusy(''); }
  }

  if (!me && !err) return (<View style={{ flex: 1, backgroundColor: c.bg }}><WorkHeader title="حسابي" /><Loader text="بنحمّل حسابك…" /></View>);
  if (err) return (<View style={{ flex: 1, backgroundColor: c.bg }}><WorkHeader title="حسابي" /><View style={{ padding: 16 }}><Empty icon="alert" title="مشكلة" text={err} actionLabel="جرّب تاني" onAction={load} /></View></View>);

  const w = me!.worker;
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <WorkHeader
        title={me!.profile.full_name}
        subtitle={w ? (w.craft?.name_ar || '') + ' · ' + (w.area || '') : 'لسه مكمّلتش بياناتك'}
        stats={w ? [{ label: 'التقييم', value: w.rating || 0 }, { label: 'شغل مكتمل', value: w.jobs_done }, { label: 'سنين خبرة', value: w.years_experience || 0, tone: 'light' }] : undefined}
      />
      <ScrollView
        contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 96 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}
      >
        <ThemeToggle />

        {!w ? (
          <Card style={{ gap: 10 }}>
            <Txt size={15} weight="bold">كمّل بياناتك عشان توصلك طلبات</Txt>
            <Txt size={12.5} color={c.textSecondary}>اختار شغلك ومنطقتك وسعر الزيارة.</Txt>
            <Btn label="كمّل البيانات" onPress={() => nav.navigate('Onboarding')} />
          </Card>
        ) : (
          <>
            <Card
              style={{
                gap: 12,
                borderColor: w.is_available ? 'rgba(16, 185, 129, 0.4)' : c.border,
                backgroundColor: w.is_available
                  ? (scheme === 'dark' ? 'rgba(16, 185, 129, 0.08)' : '#F0FDF4')
                  : c.white,
              }}
            >
              <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 12 }}>
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 14,
                    backgroundColor: w.is_available ? 'rgba(16, 185, 129, 0.16)' : (scheme === 'dark' ? 'rgba(255,255,255,0.06)' : c.bg),
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderWidth: 1,
                    borderColor: w.is_available ? 'rgba(16, 185, 129, 0.3)' : c.border,
                  }}
                >
                  <View
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: 5,
                      backgroundColor: w.is_available ? '#10B981' : '#94A3B8',
                    }}
                  />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Txt size={15} weight="black">
                    {w.is_available ? 'متاح الآن لاستقبال الطلبات' : 'غير متاح حالياً'}
                  </Txt>
                  <Txt size={11.5} color={c.textSecondary}>
                    {w.is_available ? 'حسابك ظاهر للعملاء وجاهز لتلقي الحجوزات' : 'متوقف مؤقتاً عن استقبال الطلبات الجديدة'}
                  </Txt>
                </View>
                <AvailabilitySwitch
                  value={!!w.is_available}
                  onValueChange={toggleAvailable}
                  disabled={busy === 'avail'}
                  loading={busy === 'avail'}
                />
              </View>
              <Txt size={11.5} color={c.textSecondary}>
                {w.is_verified ? 'حسابك متحقق ✓' : 'حسابك لسه تحت المراجعة، هيظهر للعملاء بعد التوثيق.'}
              </Txt>
            </Card>

            <Card style={{ gap: 10 }}>
              <SectionTitle icon="info" title="بياناتك" action={<Btn label={edit ? 'إلغاء' : 'تعديل'} size="sm" variant="ghost" onPress={() => setEdit(!edit)} />} />
              {edit ? (
                <>
                  <Field label="نبذة قصيرة"><Input value={headline} onChangeText={setHeadline} placeholder="سباكة وتسليك" /></Field>
                  <Field label="المنطقة والمحافظة">
                    <Pressable
                      onPress={() => setRegionModal(true)}
                      style={{
                        backgroundColor: c.bg,
                        borderWidth: 1.5,
                        borderColor: c.border,
                        borderRadius: 12,
                        paddingHorizontal: 15,
                        paddingVertical: 13,
                        flexDirection: 'row-reverse',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <Txt size={14} color={area && gov ? c.text : c.textMuted}>
                        {area && gov ? `${gov} - ${area}` : 'اختر محافظتك والمنطقة…'}
                      </Txt>
                      <Icon name="pin" size={16} color={c.primary} />
                    </Pressable>
                  </Field>
                  <Field label="سعر الزيارة (ج.م)"><Input value={price} onChangeText={setPrice} keyboardType="number-pad" placeholder="150" /></Field>
                  <Btn label="حفظ" onPress={save} loading={busy === 'save'} />
                </>
              ) : (
                <>
                  <Row k="النبذة" v={w.headline || '—'} />
                  <Row k="المنطقة" v={(w.area || '—') + (w.governorate ? '، ' + w.governorate : '')} />
                  <Row k="سعر الزيارة" v={w.min_price_egp + ' ج.م'} />
                  <Row k="الموبايل" v={me!.profile.phone || '—'} />
                </>
              )}
            </Card>

            <Card style={{ gap: 10 }}>
              <SectionTitle icon="cash" title="أرقام المحافظ اللي العميل يحوّل عليها" />
              <Txt size={11.5} color={c.textSecondary}>العميل بيحوّل المبلغ على الرقم اللي تسجله هنا بعد ما تخلص الشغل.</Txt>
              {METHODS.map((m) => (
                <View key={m} style={{ gap: 6 }}>
                  <Txt size={12.5} weight="bold">{PAY_LABEL[m]}</Txt>
                  <View style={{ flexDirection: 'row-reverse', gap: 8, alignItems: 'center' }}>
                    <View style={{ flex: 1 }}>
                      <Input value={num[m] || ''} onChangeText={(v) => setNum({ ...num, [m]: v })} placeholder={m === 'instapay' ? 'user@instapay' : '01xxxxxxxxx'} style={{ textAlign: 'left' }} />
                    </View>
                    <Btn label="حفظ" size="sm" onPress={() => saveMethod(m)} loading={busy === m} />
                  </View>
                </View>
              ))}
            </Card>
          </>
        )}

        <Pressable onPress={() => nav.navigate('About')}>
          <Card style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 12 }}>
            <Image source={require('../../assets/brand/koura-badge.png')} style={{ width: 34, height: 34 }} resizeMode="contain" />
            <View style={{ flex: 1 }}>
              <Txt size={13.5} weight="bold">تم التطوير بواسطة KOURA</Txt>
              <Txt size={11.5} color={c.textSecondary}>عن التطبيق وسياسة الخصوصية</Txt>
            </View>
            <Icon name="arrow" size={16} color={c.textSecondary} />
          </Card>
        </Pressable>
        <Btn label="تسجيل الخروج" variant="outline" icon="logout" onPress={async () => { await signOut(); nav.reset({ index: 0, routes: [{ name: 'Login' }] }); }} />
      </ScrollView>

      <RegionPickerModal
        visible={regionModal}
        onClose={() => setRegionModal(false)}
        selectedGov={gov}
        selectedCenter={area}
        onSelect={(selectedGov, selectedCenter) => {
          setGov(selectedGov);
          setArea(selectedCenter);
        }}
      />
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
