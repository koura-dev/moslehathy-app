import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../theme/ThemeContext';
import { useAuth } from '../store/auth';
import { Btn, Card, Field, Input, Txt, useToast } from '../ui/kit';
import { Screen } from '../ui/Screen';
import { Icon } from '../components/Icon';

const GOVS = ['القاهرة', 'الجيزة', 'الإسكندرية', 'القليوبية', 'الشرقية', 'الدقهلية', 'المنوفية', 'الغربية', 'البحيرة', 'كفر الشيخ', 'دمياط', 'بورسعيد', 'الإسماعيلية', 'السويس', 'شمال سيناء', 'جنوب سيناء', 'الفيوم', 'بني سويف', 'المنيا', 'أسيوط', 'سوهاج', 'قنا', 'الأقصر', 'أسوان', 'البحر الأحمر', 'الوادي الجديد', 'مطروح'];
const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v.trim());
const phoneOk = (v: string) => /^01[0125][0-9]{8}$/.test(v.replace(/[\s-]/g, ''));

export default function Signup() {
  const nav = useNavigation<any>();
  const { c } = useTheme();
  const { signUp } = useAuth();
  const toast = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [gov, setGov] = useState('');
  const [pass, setPass] = useState('');
  const [agree, setAgree] = useState(false);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [picker, setPicker] = useState(false);

  const submit = async () => {
    const e: Record<string, string> = {};
    if (name.trim().length < 3) e.name = 'اكتب اسمك بالكامل';
    if (!emailOk(email)) e.email = 'الإيميل مش صحيح';
    if (!phoneOk(phone)) e.phone = 'رقم موبايل مصري يبدأ بـ 010 أو 011 أو 012 أو 015';
    if (!gov) e.gov = 'اختار المحافظة';
    if (pass.length < 6) e.pass = 'كلمة السر 6 حروف على الأقل';
    if (!agree) e.agree = 'لازم توافق على الشروط';
    setErrs(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    try {
      await signUp({ full_name: name.trim(), email: email.trim(), password: pass, phone: phone.replace(/[\s-]/g, ''), governorate: gov });
      toast.show('تم إنشاء حسابك');
      nav.reset({ index: 0, routes: [{ name: 'Tabs' }] });
    } catch (err: any) {
      toast.show(err.message || 'مقدرناش نعمل الحساب', true);
      setErrs({ email: err.message || '' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen title="حساب جديد" back>
      <View style={{ gap: 4, paddingTop: 4 }}>
        <Txt size={21} weight="black">اعمل حسابك في دقيقة</Txt>
        <Txt size={13} color={c.textSecondary}>تحتاج حساب عشان تحجز وتتابع طلباتك.</Txt>
      </View>

      <Card style={{ gap: 14 }}>
        <Field label="الاسم بالكامل" error={errs.name}>
          <Input value={name} onChangeText={(v) => { setName(v); setErrs((p) => ({ ...p, name: '' })); }} placeholder="محمد إبراهيم" invalid={!!errs.name} />
        </Field>
        <Field label="الإيميل" error={errs.email}>
          <Input value={email} onChangeText={(v) => { setEmail(v); setErrs((p) => ({ ...p, email: '' })); }} placeholder="name@example.com" keyboardType="email-address" autoCapitalize="none" invalid={!!errs.email} />
        </Field>
        <Field label="الموبايل" hint="01xxxxxxxxx" error={errs.phone}>
          <Input value={phone} onChangeText={(v) => { setPhone(v); setErrs((p) => ({ ...p, phone: '' })); }} placeholder="01012345678" keyboardType="phone-pad" invalid={!!errs.phone} />
        </Field>
        <Field label="المحافظة" error={errs.gov}>
          <Pressable onPress={() => setPicker((s) => !s)} style={{ backgroundColor: c.bg, borderWidth: 1, borderColor: errs.gov ? '#DC2626' : c.border, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between' }}>
            <Txt size={14.5} color={gov ? c.text : c.textSecondary}>{gov || 'اختار المحافظة'}</Txt>
            <Icon name="pin" size={16} color={c.textSecondary} />
          </Pressable>
        </Field>
        {picker ? (
          <View style={{ maxHeight: 190, borderWidth: 1, borderColor: c.border, borderRadius: 10 }}>
            {GOVS.map((g) => (
              <Pressable key={g} onPress={() => { setGov(g); setPicker(false); setErrs((p) => ({ ...p, gov: '' })); }} style={{ paddingHorizontal: 14, paddingVertical: 9, backgroundColor: g === gov ? c.primaryLight : 'transparent' }}>
                <Txt size={13.5} weight={g === gov ? 'bold' : 'regular'}>{g}</Txt>
              </Pressable>
            ))}
          </View>
        ) : null}
        <Field label="كلمة السر" error={errs.pass}>
          <Input value={pass} onChangeText={(v) => { setPass(v); setErrs((p) => ({ ...p, pass: '' })); }} placeholder="6 حروف على الأقل" secureTextEntry invalid={!!errs.pass} />
        </Field>
        <Pressable onPress={() => { setAgree((a) => !a); setErrs((p) => ({ ...p, agree: '' })); }} style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 8 }}>
          <View style={{ width: 20, height: 20, borderRadius: 6, borderWidth: 1.5, borderColor: agree ? c.primary : c.border, backgroundColor: agree ? c.primary : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
            {agree ? <Icon name="check" size={12} color="#FFFFFF" /> : null}
          </View>
          <Txt size={12.5} color={c.textSecondary} style={{ flex: 1 }}>موافق على شروط الاستخدام وسياسة الخصوصية</Txt>
        </Pressable>
        {errs.agree ? <Txt size={11.5} color="#DC2626">{errs.agree}</Txt> : null}
        <Btn label="إنشاء الحساب" onPress={submit} loading={busy} />
      </Card>

      <View style={{ flexDirection: 'row-reverse', justifyContent: 'center', gap: 6 }}>
        <Txt size={13} color={c.textSecondary}>عندك حساب؟</Txt>
        <Pressable onPress={() => nav.navigate('Login')}>
          <Txt size={13} weight="bold" color={c.primary}>ادخل</Txt>
        </Pressable>
      </View>
    </Screen>
  );
}
