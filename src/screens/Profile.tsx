import React, { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { api } from '../api/client';
import { useAuth } from '../store/auth';
import { useTheme } from '../theme/ThemeContext';
import { Btn, Card, Empty, Field, Input, SectionTitle, Txt, useToast } from '../ui/kit';
import { Screen } from '../ui/Screen';
import { Icon } from '../components/Icon';

const phoneOk = (v: string) => !v || /^01[0125][0-9]{8}$/.test(v.replace(/[\s-]/g, ''));

export default function Profile() {
  const nav = useNavigation<any>();
  const { c } = useTheme();
  const { user, saveUser, signOut } = useAuth();
  const toast = useToast();
  const [name, setName] = useState(user?.full_name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [gov, setGov] = useState(user?.governorate || '');
  const [count, setCount] = useState<number | null>(null);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      if (!user) return;
      setName(user.full_name || '');
      setPhone(user.phone || '');
      setGov(user.governorate || '');
      api.bookings().then((l) => setCount(l.length)).catch(() => {});
    }, [user?.id]),
  );

  if (!user) {
    return (
      <Screen title="حسابي">
        <Empty icon="user" title="مسجلش دخول" text="ادخل أو اعمل حساب عشان تحجز وتتابع طلباتك." actionLabel="تسجيل الدخول" onAction={() => nav.navigate('Login')} />
      </Screen>
    );
  }

  const save = async () => {
    const e: Record<string, string> = {};
    if (name.trim().length < 3) e.name = 'اكتب اسمك بالكامل';
    if (!phoneOk(phone)) e.phone = 'رقم موبايل مصري صحيح';
    if (!gov.trim()) e.gov = 'اكتب المحافظة';
    setErrs(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    try {
      const u = await api.patchMe({ full_name: name.trim(), phone: phone.replace(/[\s-]/g, ''), governorate: gov.trim() });
      saveUser(u);
      toast.show('تم حفظ بياناتك');
    } catch (err: any) {
      toast.show(err.message || 'مقدرناش نحفظ', true);
    } finally {
      setBusy(false);
    }
  };

  const rows: [string, string, string][] = [
    ['mail', 'الإيميل', user.email || '—'],
    ['phone', 'الموبايل', user.phone || '—'],
    ['pin', 'المحافظة', user.governorate || '—'],
    ['list', 'عدد الطلبات', count === null ? '…' : String(count)],
  ];

  return (
    <Screen title="حسابي">
      <Card style={{ alignItems: 'center', gap: 8, paddingVertical: 20 }}>
        <View style={{ width: 70, height: 70, borderRadius: 35, backgroundColor: c.primaryLight, alignItems: 'center', justifyContent: 'center' }}>
          <Txt size={28} weight="black" color={c.primaryDeep} align="center">{String(user.full_name || '؟').charAt(0)}</Txt>
        </View>
        <Txt size={17} weight="black" align="center">{user.full_name}</Txt>
        <Txt size={12} color={c.textSecondary} align="center">عميل على المصلحتي</Txt>
      </Card>

      <Card style={{ gap: 10 }}>
        <SectionTitle icon="user" title="بياناتي" />
        {rows.map(([ic, k, v]) => (
          <View key={k} style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 9, borderBottomWidth: 1, borderBottomColor: c.border, paddingBottom: 7 }}>
            <Icon name={ic} size={15} color={c.textSecondary} />
            <Txt size={12} color={c.textSecondary} style={{ minWidth: 70 }}>{k}</Txt>
            <Txt size={12.5} weight="medium" style={{ flex: 1 }}>{v}</Txt>
          </View>
        ))}
      </Card>

      <Card style={{ gap: 12 }}>
        <SectionTitle icon="edit" title="تعديل البيانات" />
        <Field label="الاسم" error={errs.name}>
          <Input value={name} onChangeText={(v) => { setName(v); setErrs((p) => ({ ...p, name: '' })); }} invalid={!!errs.name} />
        </Field>
        <Field label="الموبايل" error={errs.phone}>
          <Input value={phone} onChangeText={(v) => { setPhone(v); setErrs((p) => ({ ...p, phone: '' })); }} keyboardType="phone-pad" invalid={!!errs.phone} />
        </Field>
        <Field label="المحافظة" error={errs.gov}>
          <Input value={gov} onChangeText={(v) => { setGov(v); setErrs((p) => ({ ...p, gov: '' })); }} invalid={!!errs.gov} />
        </Field>
        <Btn label="حفظ التعديلات" onPress={save} loading={busy} />
      </Card>

      <Card style={{ gap: 4, paddingVertical: 6 }}>
        {([['chat', 'تواصل معنا', 'Contact'], ['shield', 'الشروط والخصوصية', 'Contact'], ['alert', 'حذف البيانات', 'Contact']] as [string, string, string][]).map(([ic, label, target]) => (
          <Pressable key={label} onPress={() => nav.navigate(target)} style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 10, paddingVertical: 11 }}>
            <Icon name={ic} size={16} color={c.textSecondary} />
            <Txt size={13} style={{ flex: 1 }}>{label}</Txt>
            <Icon name="arrow" size={14} color={c.textSecondary} />
          </Pressable>
        ))}
      </Card>

      <Btn label="خروج" variant="outline" icon="logout" onPress={async () => { await signOut(); nav.reset({ index: 0, routes: [{ name: 'Login' }] }); }} />
      <Txt size={11} color={c.textSecondary} align="center">نسخة معاينة — البيانات تجريبية</Txt>
    </Screen>
  );
}
