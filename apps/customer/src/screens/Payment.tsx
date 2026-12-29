import React, { useCallback, useState } from 'react';
import { Image, Linking, Pressable, View } from 'react-native';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { api } from '../api/client';
import { useTheme } from '../theme/ThemeContext';
import { Btn, Card, Loader, SectionTitle, StatusPill, Txt, useToast } from '../ui/kit';
import { Screen } from '../ui/Screen';

const LABEL: Record<string, string> = {
  cash: 'كاش عند التسليم',
  vodafone_cash: 'فودافون كاش',
  orange_cash: 'أورنج كاش',
  etisalat_cash: 'اتصالات كاش',
  instapay: 'إنستاباي',
};
const ORDER = ['cash', 'vodafone_cash', 'orange_cash', 'etisalat_cash', 'instapay'];

export default function Payment() {
  const nav = useNavigation<any>();
  const route = useRoute<any>();
  const { c } = useTheme();
  const toast = useToast();
  const id = route.params?.id;
  const [pay, setPay] = useState<any>(null);
  const [method, setMethod] = useState('cash');
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');

  const load = useCallback(async () => {
    try {
      setErr('');
      const p = await api.payment(id);
      setPay(p);
      setMethod(p.method || 'cash');
    } catch (e: any) { setErr(e.message || 'مش قادرين نجيب تفاصيل الدفع.'); }
  }, [id]);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function attachAndSend() {
    setBusy('pick');
    try {
      const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.6, base64: true });
      if (res.canceled || !res.assets || !res.assets[0]) { setBusy(''); return; }
      const asset = res.assets[0];
      setBusy('send');
      await api.sendProof(id, method, asset.base64 || '', asset.mimeType || 'image/jpeg');
      toast.show('وصلنا إثبات التحويل، الصنايعي هيأكد الاستلام');
      await load();
    } catch (e: any) {
      toast.show(e.message || 'مش قادرين نرفع الصورة', true);
    } finally { setBusy(''); }
  }

  async function markCash() {
    setBusy('cash');
    try {
      await api.sendProof(id, 'cash', '', '');
      toast.show('سجلنا إنك هتدفع كاش');
      await load();
    } catch (e: any) { toast.show(e.message || 'مش قادرين نسجل الدفع', true); }
    finally { setBusy(''); }
  }

  if (err) return <Screen title="الدفع" back><Txt size={13} color={c.textSecondary}>{err}</Txt></Screen>;
  if (!pay) return <Screen title="الدفع" back><Loader text="بنحمّل تفاصيل الدفع…" /></Screen>;

  const numbers = (pay.methods || []).filter((m: any) => m.number);
  const status = pay.status || 'unpaid';

  return (
    <Screen title="الدفع" back>
      <Card style={{ gap: 8 }}>
        <View style={{ flexDirection: 'row-reverse', alignItems: 'center' }}>
          <Txt size={14} weight="bold" style={{ flex: 1 }}>المبلغ المطلوب</Txt>
          <Txt size={20} weight="black" color={c.primaryDeep}>{(pay.final_price_egp || pay.total_egp || 0) + ' ج.م'}</Txt>
        </View>
        <StatusPill
          label={status === 'confirmed' ? 'تم استلام المبلغ' : status === 'claimed' ? 'مستني تأكيد الصنايعي' : 'لسه ما اتدفعش'}
          tone={status === 'confirmed' ? 'ok' : status === 'claimed' ? 'pending' : 'muted'}
        />
      </Card>

      <Card style={{ gap: 10 }}>
        <SectionTitle icon="cash" title="اختار طريقة الدفع" />
        <Txt size={11.5} color={c.textSecondary}>الدفع بيتم للصنايعي مباشرة، والمنصة مش بتاخد أي عمولة.</Txt>
        <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8 }}>
          {ORDER.map((m) => (
            <Pressable key={m} onPress={() => setMethod(m)}>
              <View style={{ backgroundColor: method === m ? c.primary : c.white, borderWidth: 1, borderColor: method === m ? c.primary : c.border, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999 }}>
                <Txt size={12.5} weight="bold" color={method === m ? '#FFFFFF' : c.text}>{LABEL[m]}</Txt>
              </View>
            </Pressable>
          ))}
        </View>
      </Card>

      {method !== 'cash' ? (
        <Card style={{ gap: 10 }}>
          <SectionTitle icon="card" title={'رقم ' + LABEL[method]} />
          {numbers.filter((m: any) => m.method === method).length ? (
            numbers.filter((m: any) => m.method === method).map((m: any, i: number) => (
              <View key={i} style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 8 }}>
                <Txt size={15} weight="black" style={{ flex: 1, textAlign: 'left' }}>{m.number}</Txt>
                {m.holder_name ? <Txt size={11.5} color={c.textSecondary}>{m.holder_name}</Txt> : null}
              </View>
            ))
          ) : (
            <Txt size={12.5} color={c.textSecondary}>الصنايعي لسه ما سجلش رقم {LABEL[method]}. كلّمه أو اختار طريقة تانية.</Txt>
          )}
          <Txt size={11.5} color={c.textSecondary}>حوّل المبلغ على الرقم ده، وبعدين ارفع صورة التحويل.</Txt>
          <Btn label="ارفع صورة التحويل" onPress={attachAndSend} loading={busy === 'send'} disabled={!!busy} />
        </Card>
      ) : (
        <Card style={{ gap: 10 }}>
          <SectionTitle icon="cash" title="كاش عند التسليم" />
          <Txt size={12.5} color={c.textSecondary}>ادفع للصنايعي {pay.total_egp || 0} ج.م بعد ما يخلص الشغل، وبعدها أكّد إنك دفعت.</Txt>
          <Btn label="دفعت للصنايعي" onPress={markCash} loading={busy === 'cash'} disabled={!!busy} />
        </Card>
      )}

      {pay.proof_url ? (
        <Card style={{ gap: 8 }}>
          <SectionTitle icon="check" title="صورة التحويل" />
          <Image source={{ uri: pay.proof_url }} style={{ width: '100%', height: 180, borderRadius: 12 }} resizeMode="cover" />
        </Card>
      ) : null}

      {status === 'confirmed' ? <Btn label="قيّم الشغل" variant="navy" onPress={() => nav.navigate('Review', { id })} /> : null}
    </Screen>
  );
}
