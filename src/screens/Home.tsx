import React, { useEffect, useState } from 'react';
import { Image, Pressable, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { api, Craft, Worker } from '../api/client';
import { useTheme } from '../theme/ThemeContext';
import { font, iconOf, radius, tone } from '../theme/tokens';
import { Avatar, Btn, Card, Chip, Loader, Stars, Txt } from '../ui/kit';
import { Screen } from '../ui/Screen';
import { Icon } from '../components/Icon';
import { useAuth } from '../store/auth';

const STEPS = [
  ['اختيار الخدمة', 'حدد القسم اللي محتاجه وشوف الخدمات والأسعار المعلنة.'],
  ['الميعاد والعنوان', 'اختار اليوم والساعة، واحفظ عنوانك مرة واحدة.'],
  ['الفني يوصلك', 'بيوصلك في الميعاد، وبيتأكد من الشغل معاك قبل ما يبدأ.'],
  ['قيّم الشغل', 'بعد ما يخلص، تقييمك بيساعد باقي العملاء يختاروا صح.'],
];

const QUOTES = [
  ['حجزت سباك في نص ساعة وجه في الميعاد بالظبط. أول مرة أحس إن الحكاية سهلة كده.', 'سارة محمد — مدينة نصر', 5],
  ['السعر كان معلن قبل الحجز، ومفيش أي مفاجآت في الآخر. التجربة نضيفة.', 'محمد عبد الله — الدقي', 5],
  ['تابعت حالة الطلب من الموبايل لحد ما الفني خلص، وبعدها قيّمت الشغل.', 'هالة رمضان — المعادي', 4],
];

export default function Home() {
  const nav = useNavigation<any>();
  const { c } = useTheme();
  const { user } = useAuth();
  const [crafts, setCrafts] = useState<Craft[] | null>(null);
  const [top, setTop] = useState<Worker[]>([]);
  const [err, setErr] = useState('');

  useEffect(() => {
    let alive = true;
    api.crafts().then((cs) => alive && setCrafts(cs)).catch((e) => alive && setErr(e.message));
    api.workers({}).then((ws) => alive && setTop([...ws].sort((a, b) => b.rating - a.rating).slice(0, 4))).catch(() => {});
    return () => { alive = false; };
  }, []);

  return (
    <Screen>
      {/* hero */}
      <View style={{ backgroundColor: c.navy, borderRadius: radius.lg, padding: 20, gap: 12, overflow: 'hidden' }}>
        <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 10 }}>
          <View style={{ width: 34, height: 34, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="wrench" size={18} color="#FFC39A" />
          </View>
          <Txt size={12.5} color="#FFC39A" weight="bold">الصنايعي الصح — أقرب مما تتخيل</Txt>
        </View>
        <Txt size={26} weight="black" color="#FFFFFF" style={{ lineHeight: 40 }}>صنايعي شاطر{'\n'}لباب بيتك</Txt>
        <Txt size={13.5} color="rgba(255,255,255,0.78)">
          سباكة، كهرباء، تكييف، نجارة وأكتر. تختار الخدمة، تحدد الميعاد والعنوان، والفني يوصلك بأسعار معلنة قبل الحجز.
        </Txt>
        <View style={{ flexDirection: 'row-reverse', gap: 10, marginTop: 4 }}>
          <Btn label="اطلب صنايعي" onPress={() => nav.navigate('Pros')} style={{ flex: 1 }} />
          <Btn label="الخدمات" variant="outline" labelColor="#FFFFFF" onPress={() => nav.navigate('Services')} style={{ flex: 1, borderColor: 'rgba(255,255,255,0.3)' }} />
        </View>
        {user ? <Txt size={12} color="rgba(255,255,255,0.65)">أهلاً {String(user.full_name || '').split(' ')[0]} — حسابك جاهز</Txt> : null}
      </View>

      {/* stats */}
      <View style={{ flexDirection: 'row-reverse', gap: 10 }}>
        {[['8', 'خدمات أساسية'], ['27', 'محافظة'], ['200+', 'فني متحقق'], ['4', 'خطوات للحجز']].map(([n, l]) => (
          <Card key={l} style={{ flex: 1, padding: 10, alignItems: 'center', gap: 2 }}>
            <Txt size={17} weight="black" color={c.primaryDeep} align="center">{n}</Txt>
            <Txt size={10.5} color={c.textSecondary} align="center">{l}</Txt>
          </Card>
        ))}
      </View>

      {/* crafts */}
      <View style={{ gap: 10 }}>
        <View style={{ flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between' }}>
          <Txt size={17} weight="bold">الخدمات المتاحة</Txt>
          <Pressable onPress={() => nav.navigate('Services')}>
            <Txt size={12.5} weight="bold" color={c.primary}>كل الخدمات</Txt>
          </Pressable>
        </View>
        {!crafts && !err ? <Loader text="بنجيب الخدمات…" /> : null}
        {err ? <Card><Txt size={13} color={c.textSecondary}>مقدرناش نجيب الخدمات. {err}</Txt></Card> : null}
        <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 10 }}>
          {(crafts || []).map((cr) => {
            const [bg, fg] = tone(cr.slug);
            return (
              <Pressable key={cr.id} onPress={() => nav.navigate('Pros', { craft: cr.slug })} style={{ width: '48%' }}>
                <Card style={{ gap: 8, padding: 13 }}>
                  <View style={{ width: 38, height: 38, borderRadius: 13, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name={iconOf(cr)} size={20} color={fg} />
                  </View>
                  <Txt size={14} weight="bold">{cr.name_ar}</Txt>
                  <Txt size={11} color={c.textSecondary} numberOfLines={2}>{cr.tagline_ar}</Txt>
                  <Txt size={11.5} weight="bold" color={c.primaryDeep}>من {cr.min_price_egp} ج.م</Txt>
                </Card>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* how it works */}
      <View style={{ gap: 10 }}>
        <Txt size={17} weight="bold">إزاي بنشتغل</Txt>
        <Txt size={12.5} color={c.textSecondary}>من أول ما تختار الخدمة لحد ما الفني يخلص وياخد تقييمك — أربع خطوات بس.</Txt>
        {STEPS.map(([t, d], i) => (
          <Card key={t} style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 12, padding: 13 }}>
            <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: c.primaryLight, alignItems: 'center', justifyContent: 'center' }}>
              <Txt size={13} weight="black" color={c.primaryDeep} align="center">{i + 1}</Txt>
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Txt size={13.5} weight="bold">{t}</Txt>
              <Txt size={11.5} color={c.textSecondary}>{d}</Txt>
            </View>
          </Card>
        ))}
      </View>

      {/* top workers */}
      <View style={{ gap: 10 }}>
        <View style={{ flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between' }}>
          <Txt size={17} weight="bold">أفضل الحرفيين</Txt>
          <Pressable onPress={() => nav.navigate('Pros')}>
            <Txt size={12.5} weight="bold" color={c.primary}>كل الفنيين</Txt>
          </Pressable>
        </View>
        {top.map((w) => (
          <Pressable key={w.id} onPress={() => nav.navigate('Pro', { id: w.id })}>
            <Card style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 12, padding: 13 }}>
              <Avatar name={w.full_name} slug={w.craft?.slug} size={46} available={w.is_available !== false} />
              <View style={{ flex: 1, gap: 3 }}>
                <Txt size={14} weight="bold">{w.full_name}</Txt>
                <Txt size={11.5} color={c.textSecondary}>{w.craft?.name_ar} · {w.area}، {w.governorate}</Txt>
                <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 5 }}>
                  <Stars value={w.rating} />
                  <Txt size={11} color={c.textSecondary}>{w.rating} ({w.rating_count} تقييم)</Txt>
                </View>
              </View>
              <View style={{ alignItems: 'flex-start', gap: 2 }}>
                <Txt size={13} weight="black" color={c.primaryDeep}>من {w.min_price_egp}</Txt>
                <Txt size={10} color={c.textSecondary}>ج.م / زيارة</Txt>
              </View>
            </Card>
          </Pressable>
        ))}
      </View>

      {/* join as pro */}
      <View style={{ backgroundColor: c.softTint, borderRadius: radius.lg, borderWidth: 1, borderColor: c.roseBorder, padding: 18, gap: 8 }}>
        <Txt size={16} weight="bold">شغلك يوصل لناس أكتر</Txt>
        <Txt size={12.5} color={c.textSecondary}>سجّل كفني على المصلحتي، واستقبل طلبات قريبة منك في محافظتك.</Txt>
        <Btn label="انضم كفني" variant="navy" size="sm" onPress={() => nav.navigate('Contact')} style={{ alignSelf: 'flex-start' }} />
      </View>

      {/* quotes */}
      <View style={{ gap: 10 }}>
        <Txt size={17} weight="bold">آراء مستخدمينا</Txt>
        {QUOTES.map(([q, who, n]) => (
          <Card key={who as string} style={{ gap: 8 }}>
            <Stars value={n as number} />
            <Txt size={12.5}>{q as string}</Txt>
            <Txt size={11.5} weight="bold" color={c.textSecondary}>{who as string}</Txt>
          </Card>
        ))}
      </View>

      <Txt size={11} color={c.textSecondary} align="center">نسخة معاينة — البيانات تجريبية</Txt>
    </Screen>
  );
}
