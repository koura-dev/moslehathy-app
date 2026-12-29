import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { api, Craft } from '../api/client';
import { useTheme } from '../theme/ThemeContext';
import { Btn, Field, Input, Txt, useToast } from '../ui/kit';
import { RegionPickerModal } from '../ui/RegionPickerModal';
import { useAuth } from '../store/auth';
import { Icon } from '../components/Icon';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function Signup() {
  const nav = useNavigation<any>();
  const { c } = useTheme();
  const toast = useToast();
  const { signUp } = useAuth();
  const insets = useSafeAreaInsets();
  const [crafts, setCrafts] = useState<Craft[]>([]);
  const [craft, setCraft] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [gov, setGov] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [regionModal, setRegionModal] = useState(false);
  const topPadding = Math.max(insets.top, 24) + 20;

  useEffect(() => { api.crafts().then(setCrafts).catch(() => {}); }, []);

  async function submit() {
    setErr('');
    if (!name.trim() || !email.trim() || !phone.trim() || !gov.trim() || password.length < 6) {
      setErr('كمّل البيانات، واختار المحافظة، وكلمة السر 6 حروف على الأقل.');
      return;
    }
    setBusy(true);
    try {
      await signUp({ full_name: name.trim(), email: email.trim(), password, phone: phone.trim(), governorate: gov.trim() });
      nav.reset({ index: 0, routes: [{ name: 'Onboarding', params: { craft } }] });
    } catch (e: any) {
      setErr(e.message || 'مش قادرين نعمل الحساب.');
      toast.show(e.message || 'فشل إنشاء الحساب', true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 14, paddingTop: topPadding, paddingBottom: 40 }}>
        <Txt size={24} weight="black">سجّل كصنايعي</Txt>
        <Txt size={13} color={c.textSecondary}>مجاناً. بعد التسجيل تكمّل شغلك وأسعارك ويظهر اسمك للعملاء.</Txt>

        <Field label="الاسم بالكامل"><Input value={name} onChangeText={setName} placeholder="محمد أحمد" /></Field>
        <Field label="الإيميل"><Input value={email} onChangeText={setEmail} placeholder="name@mail.com" keyboardType="email-address" autoCapitalize="none" style={{ textAlign: 'left' }} /></Field>
        <Field label="الموبايل"><Input value={phone} onChangeText={setPhone} placeholder="01012345678" keyboardType="phone-pad" style={{ textAlign: 'left' }} /></Field>

        <Field label="المحافظة والمنطقة">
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
            <Txt size={14} color={gov ? c.text : c.textMuted}>{gov || 'اختر محافظتك والمنطقة…'}</Txt>
            <Icon name="pin" size={16} color={c.primary} />
          </Pressable>
        </Field>

        <Field label="كلمة السر" hint="6 حروف على الأقل"><Input value={password} onChangeText={setPassword} placeholder="••••••" secureTextEntry /></Field>

        <Field label="شغلك">
          <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8 }}>
            {crafts.map((cr) => {
              const on = craft === cr.slug;
              return (
                <Btn key={cr.id} label={cr.name_ar} size="sm" variant={on ? 'primary' : 'outline'} onPress={() => setCraft(cr.slug)} />
              );
            })}
          </View>
        </Field>

        {err ? <Txt size={12.5} color="#DC2626">{err}</Txt> : null}
        <Btn label="إنشاء الحساب" onPress={submit} loading={busy} />
        <Btn label="عندي حساب بالفعل" variant="ghost" onPress={() => nav.navigate('Login')} />
      </ScrollView>

      <RegionPickerModal
        visible={regionModal}
        onClose={() => setRegionModal(false)}
        selectedGov={gov}
        onSelect={(selectedGov, selectedCenter) => {
          setGov(selectedGov + ' - ' + selectedCenter);
        }}
      />
    </KeyboardAvoidingView>
  );
}
