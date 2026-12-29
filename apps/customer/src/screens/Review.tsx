import React, { useState } from 'react';
import { View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { api } from '../api/client';
import { useTheme } from '../theme/ThemeContext';
import { Btn, Card, Input, Stars, Txt, useToast } from '../ui/kit';
import { Screen } from '../ui/Screen';

const LABELS = ['', 'ضعيف', 'مقبول', 'كويس', 'حلو', 'ممتاز'];

export default function Review() {
  const nav = useNavigation<any>();
  const route = useRoute<any>();
  const { c } = useTheme();
  const toast = useToast();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);

  const save = async () => {
    if (!rating) { toast.show('اختار عدد النجوم الأول', true); return; }
    setBusy(true);
    try {
      await api.reviewBooking(route.params?.id, rating, comment.trim());
      toast.show('شكراً على تقييمك');
      nav.goBack();
    } catch (e: any) {
      toast.show(e.message || 'مقدرناش نحفظ التقييم', true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen title="تقييم الشغل" back>
      <View style={{ alignItems: 'center', gap: 6, paddingTop: 8 }}>
        <Txt size={20} weight="black" align="center">قيّم الشغل</Txt>
        {route.params?.code ? <Txt size={12.5} color={c.textSecondary} align="center">طلب {route.params.code}</Txt> : null}
        <Txt size={12.5} color={c.textSecondary} align="center">تقييمك بيساعد باقي العملاء يختاروا صح.</Txt>
      </View>
      <Card style={{ gap: 16, alignItems: 'center', paddingVertical: 22 }}>
        <Stars value={rating} onChange={setRating} />
        <Txt size={13} weight="bold" color={rating ? c.primaryDeep : c.textSecondary}>{rating ? LABELS[rating] : 'اختار من 1 إلى 5 نجوم'}</Txt>
        <View style={{ width: '100%', gap: 6 }}>
          <Txt size={13} weight="bold">رأيك في الشغل <Txt size={11.5} color={c.textSecondary}> (اختياري)</Txt></Txt>
          <Input value={comment} onChangeText={setComment} placeholder="مثال: جه في الميعاد وشغل نضيف" multiline numberOfLines={4} style={{ minHeight: 96, textAlignVertical: 'top' }} />
        </View>
        <Btn label="حفظ التقييم" onPress={save} loading={busy} style={{ width: '100%' }} />
      </Card>
    </Screen>
  );
}
