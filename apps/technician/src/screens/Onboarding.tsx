import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { api, Craft } from '../api/client';
import { useTheme } from '../theme/ThemeContext';
import { Btn, Card, Field, Input, Txt, useToast } from '../ui/kit';
import { WorkHeader } from '../ui/WorkHeader';
import { RegionPickerModal } from '../ui/RegionPickerModal';
import { useAuth } from '../store/auth';
import { Icon } from '../components/Icon';

export default function Onboarding() {
  const nav = useNavigation<any>();
  const route = useRoute<any>();
  const { c } = useTheme();
  const toast = useToast();
  const { user } = useAuth();
  const [crafts, setCrafts] = useState<Craft[]>([]);
  const [craft, setCraft] = useState<string>(route.params?.craft || '');
  const [name, setName] = useState(user?.full_name || '');
  const [area, setArea] = useState('');
  const [gov, setGov] = useState(user?.governorate || 'القاهرة');
  const [headline, setHeadline] = useState('');
  const [price, setPrice] = useState('150');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [regionModal, setRegionModal] = useState(false);

  useEffect(() => {
    api.crafts().then((data) => {
      setCrafts(data || []);
      if (!craft && data && data.length > 0) {
        setCraft(data[0].slug);
      }
    }).catch(() => {});
  }, [craft]);

  useEffect(() => {
    if (user?.full_name && !name) setName(user.full_name);
    if (user?.governorate && !gov) setGov(user.governorate);
  }, [user, name, gov]);

  async function save() {
    setErr('');
    const fullName = name.trim() || user?.full_name || 'صنايعي';
    const governorate = gov.trim() || user?.governorate || 'القاهرة';
    const selectedArea = area.trim() || 'المنطقة الرئيسية';
    const selectedCraft = craft || (crafts[0]?.slug || '');

    setBusy(true);
    try {
      await api.saveProfile({
        craft_slug: selectedCraft,
        full_name: fullName,
        area: selectedArea,
        governorate: governorate,
        headline: headline.trim(),
        min_price_egp: Number(price) || 0,
      });
      toast.show('بروفايلك جاهز');
      nav.reset({ index: 0, routes: [{ name: 'Tabs' }] });
    } catch (e: any) {
      setErr(e.message || 'مش قادرين نحفظ بياناتك.');
      toast.show(e.message || 'فشل الحفظ', true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <WorkHeader title="خطوة أخيرة" subtitle="بياناتك اللي العميل يشوفها" />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 30 }}>
        <Card style={{ gap: 10 }}>
          <Field label="الاسم بالكامل"><Input value={name} onChangeText={setName} placeholder="محمد أحمد" /></Field>
          <Field label="شغلك">
            <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8 }}>
              {crafts.map((cr) => (
                <Btn key={cr.id} label={cr.name_ar} size="sm" variant={craft === cr.slug ? 'primary' : 'outline'} onPress={() => setCraft(cr.slug)} />
              ))}
            </View>
          </Field>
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
          <Field label="نبذة قصيرة"><Input value={headline} onChangeText={setHeadline} placeholder="سباكة وتسليك مواسير" /></Field>
          <Field label="سعر الزيارة (ج.م)"><Input value={price} onChangeText={setPrice} keyboardType="number-pad" /></Field>
          {err ? <Txt size={12.5} color="#DC2626">{err}</Txt> : null}
          <Btn label="احفظ وابدأ" onPress={save} loading={busy} />
        </Card>
        <Txt size={11.5} color={c.textSecondary} align="center">مفيش رسوم على المنصة. انت بتاخد فلوسك من العميل مباشرة.</Txt>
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
