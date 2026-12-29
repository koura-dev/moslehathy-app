import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';
import { EGYPT_GOVERNORATES } from '../data/regions';
import { useTheme } from '../theme/ThemeContext';
import { Input, Txt } from './kit';
import { Icon } from '../components/Icon';

type SuggestionItem = {
  gov: string;
  center: string;
};

const ALL_REGIONS: SuggestionItem[] = [];
EGYPT_GOVERNORATES.forEach((g) => {
  g.centers.forEach((c) => {
    ALL_REGIONS.push({ gov: g.name, center: c });
  });
});

const POPULAR_SUGGESTIONS: SuggestionItem[] = [
  { gov: 'القاهرة', center: 'مدينة نصر' },
  { gov: 'القاهرة', center: 'المعادي' },
  { gov: 'القاهرة', center: 'مصر الجديدة' },
  { gov: 'القاهرة', center: 'التجمع الخامس' },
  { gov: 'الجيزة', center: 'الدقي' },
  { gov: 'الجيزة', center: 'الهرم' },
  { gov: 'الجيزة', center: '6 أكتوبر' },
  { gov: 'الإسكندرية', center: 'سموحة' },
  { gov: 'الإسكندرية', center: 'سيدي جابر' },
  { gov: 'القليوبية', center: 'بنها' },
  { gov: 'الدقهلية', center: 'المنصورة' },
  { gov: 'الشرقية', center: 'الزقازيق' },
  { gov: 'الغربية', center: 'طنطا' },
];

export function RegionPickerModal({
  visible,
  onClose,
  selectedGov,
  selectedCenter,
  onSelect,
}: {
  visible: boolean;
  onClose: () => void;
  selectedGov: string;
  selectedCenter?: string;
  onSelect: (gov: string, center: string) => void;
}) {
  const { c, scheme } = useTheme();
  const isDark = scheme === 'dark';
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();
  const results = q.length === 0
    ? POPULAR_SUGGESTIONS
    : ALL_REGIONS.filter(
        (item) => item.gov.toLowerCase().includes(q) || item.center.toLowerCase().includes(q)
      ).slice(0, 30);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' }}>
        <View
          style={{
            backgroundColor: c.white,
            borderTopLeftRadius: 32,
            borderTopRightRadius: 32,
            height: '72%',
            padding: 20,
            gap: 16,
            borderTopWidth: 1.5,
            borderColor: isDark ? 'rgba(255,255,255,0.1)' : c.border,
            overflow: 'hidden',
          }}
        >
          <View style={{ flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between' }}>
            <Txt size={18} weight="black" numberOfLines={1} style={{ flex: 1 }}>البحث عن منطقتك أو محافظتك</Txt>
            <Pressable onPress={onClose} hitSlop={10}>
              <Icon name="x" size={22} color={c.text} />
            </Pressable>
          </View>

          <Input
            value={query}
            onChangeText={setQuery}
            placeholder="اكتب اسم منطقتك، الحي، أو المحافظة (مثل: مدينة نصر، الدقي…)"
            autoFocus
          />

          <Txt size={12} color={c.textSecondary}>
            {q.length === 0 ? 'الأكثر طلباً واقتراباً:' : `نتائج البحث (${results.length}):`}
          </Txt>

          <ScrollView contentContainerStyle={{ gap: 8, paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
            {results.map((item, idx) => {
              const isSelected = item.gov === selectedGov && item.center === selectedCenter;
              return (
                <Pressable
                  key={idx}
                  onPress={() => {
                    onSelect(item.gov, item.center);
                    onClose();
                  }}
                  style={({ pressed }) => [
                    {
                      backgroundColor: isSelected ? c.primaryLight : (isDark ? '#17243B' : c.white),
                      borderWidth: 1.2,
                      borderColor: isSelected ? c.primary : (isDark ? 'rgba(255,255,255,0.08)' : c.border),
                      borderRadius: 14,
                      padding: 14,
                      flexDirection: 'row-reverse',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      overflow: 'hidden',
                      opacity: pressed ? 0.85 : 1,
                    },
                  ]}
                >
                  <View style={{ flex: 1, gap: 2 }}>
                    <Txt size={15} weight="bold" color={isSelected ? c.primary : c.text} numberOfLines={1}>
                      {item.center}
                    </Txt>
                    <Txt size={11.5} color={c.textSecondary} numberOfLines={1}>
                      محافظة {item.gov}
                    </Txt>
                  </View>
                  {isSelected ? <Icon name="check" size={18} color={c.primary} /> : <Icon name="pin" size={16} color={c.textSecondary} />}
                </Pressable>
              );
            })}
            {results.length === 0 ? (
              <View style={{ paddingVertical: 40, alignItems: 'center', gap: 8 }}>
                <Txt size={14} color={c.textSecondary} align="center">لا توجد نتائج مطابقة لبحثك</Txt>
                <Txt size={12} color={c.textMuted} align="center">تأكد من كتابة اسم الحي أو المحافظة بشكل صحيح</Txt>
              </View>
            ) : null}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
