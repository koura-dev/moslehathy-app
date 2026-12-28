import React, { useState } from 'react';
import { Image, Pressable, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../theme/ThemeContext';
import { useAuth } from '../store/auth';
import { Btn, Card, Field, Input, Txt, useToast } from '../ui/kit';
import { Screen } from '../ui/Screen';
import { Icon } from '../components/Icon';

const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v.trim());

export default function Login() {
  const nav = useNavigation<any>();
  const { c } = useTheme();
  const { signIn } = useAuth();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [errE, setErrE] = useState('');
  const [errP, setErrP] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const submit = async () => {
    let ok = true;
    setErrE(''); setErrP('');
    if (!emailOk(email)) { setErrE('اكتب إيميل صحيح'); ok = false; }
    if (pass.length < 6) { setErrP('كلمة السر 6 حروف على الأقل'); ok = false; }
    if (!ok) return;
    setBusy(true);
    try {
      const u = await signIn(email, pass);
      toast.show('أهلاً ' + String(u.full_name || '').split(' ')[0]);
      nav.reset({ index: 0, routes: [{ name: 'Tabs' }] });
    } catch (e: any) {
      setErrP(e.message || 'مقدرناش ندخل');
      toast.show(e.message || 'مقدرناش ندخل', true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen title="تسجيل الدخول" back>
      <View style={{ alignItems: 'center', gap: 8, paddingTop: 6 }}>
        <View style={{ width: 74, height: 74, borderRadius: 22, backgroundColor: c.white, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: c.border }}>
          <Image source={require('../../assets/img/emblem.png')} style={{ width: 56, height: 56 }} resizeMode="contain" />
        </View>
        <Txt size={21} weight="black" align="center">أهلاً بيك تاني</Txt>
        <Txt size={13} color={c.textSecondary} align="center">ادخل على حسابك وتابع طلباتك.</Txt>
      </View>

      <Card style={{ gap: 14 }}>
        <Field label="الإيميل" error={errE}>
          <Input value={email} onChangeText={(v) => { setEmail(v); setErrE(''); }} placeholder="name@example.com" keyboardType="email-address" autoCapitalize="none" invalid={!!errE} />
        </Field>
        <Field label="كلمة السر" error={errP}>
          <View>
            <Input value={pass} onChangeText={(v) => { setPass(v); setErrP(''); }} placeholder="••••••" secureTextEntry={!showPass} invalid={!!errP} style={{ paddingLeft: 44 }} />
            <Pressable onPress={() => setShowPass((s) => !s)} style={{ position: 'absolute', left: 10, top: 10 }}>
              <Icon name={showPass ? 'x' : 'lock'} size={18} color={c.textSecondary} />
            </Pressable>
          </View>
        </Field>
        <Btn label="دخول" onPress={submit} loading={busy} />
      </Card>

      <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 10 }}>
        <View style={{ flex: 1, height: 1, backgroundColor: c.border }} />
        <Txt size={12} color={c.textSecondary}>أو</Txt>
        <View style={{ flex: 1, height: 1, backgroundColor: c.border }} />
      </View>

      <Btn label="الدخول بجوجل" variant="outline" icon="shield" onPress={() => toast.show('الدخول بجوجل هيتفعّل قريبًا — استخدم الإيميل دلوقتي')} />

      <View style={{ flexDirection: 'row-reverse', justifyContent: 'center', gap: 6 }}>
        <Txt size={13} color={c.textSecondary}>معندكش حساب؟</Txt>
        <Pressable onPress={() => nav.navigate('Signup')}>
          <Txt size={13} weight="bold" color={c.primary}>اعمل حساب جديد</Txt>
        </Pressable>
      </View>
    </Screen>
  );
}
