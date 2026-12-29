import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../theme/ThemeContext';
import { Btn, Field, Input, Txt, useToast } from '../ui/kit';
import { useAuth } from '../store/auth';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function Login() {
  const nav = useNavigation<any>();
  const { c } = useTheme();
  const toast = useToast();
  const { signIn } = useAuth();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const topPadding = Math.max(insets.top, 24) + 24;

  async function submit() {
    setErr('');
    if (!email.trim() || !password) { setErr('اكتب الإيميل وكلمة السر.'); return; }
    setBusy(true);
    try {
      await signIn(email, password);
      nav.reset({ index: 0, routes: [{ name: 'Tabs' }] });
    } catch (e: any) {
      setErr(e.message || 'مش قادرين نسجل دخول دلوقتي.');
      toast.show(e.message || 'فشل تسجيل الدخول', true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16, paddingTop: topPadding }}>
        <View style={{ gap: 6 }}>
          <Txt size={26} weight="black">أهلاً بيك يا أسطى</Txt>
          <Txt size={13.5} color={c.textSecondary}>سجّل دخولك تشوف الطلبات اللي مستنياك في منطقتك.</Txt>
        </View>

        <Field label="الإيميل">
          <Input value={email} onChangeText={setEmail} placeholder="name@mail.com" keyboardType="email-address" autoCapitalize="none" style={{ textAlign: 'left' }} />
        </Field>
        <Field label="كلمة السر">
          <Input value={password} onChangeText={setPassword} placeholder="••••••" secureTextEntry />
        </Field>
        {err ? <Txt size={12.5} color="#DC2626">{err}</Txt> : null}

        <Btn label="دخول" onPress={submit} loading={busy} />
        <Pressable onPress={() => nav.navigate('Signup')} style={{ alignItems: 'center', paddingVertical: 8 }}>
          <Txt size={13} weight="bold" color={c.primaryDeep}>لسه معندكش حساب؟ سجّل كصنايعي</Txt>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
