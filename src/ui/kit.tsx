import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import {
  ActivityIndicator, Animated, Platform, Pressable, StyleSheet, Text, TextInput,
  TextInputProps, View, ViewStyle, TextStyle, StyleProp,
} from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { font, radius } from '../theme/tokens';
import { Icon } from '../components/Icon';

/* ------------------------------------------------------------------ text */
export function Txt({
  children, size = 14, weight = 'regular', color, style, align = 'right', numberOfLines,
}: {
  children?: React.ReactNode; size?: number; weight?: 'regular' | 'medium' | 'bold' | 'black';
  color?: string; style?: StyleProp<TextStyle>; align?: 'right' | 'left' | 'center'; numberOfLines?: number;
}) {
  const { c } = useTheme();
  return (
    <Text
      numberOfLines={numberOfLines}
      style={[{ fontFamily: font[weight], fontSize: size, color: color || c.text, textAlign: align, lineHeight: Math.round(size * 1.65) }, style]}
    >
      {children}
    </Text>
  );
}

/* ----------------------------------------------------------------- cards */
export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const { c, scheme } = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: c.white,
          borderRadius: radius.md,
          borderWidth: 1,
          borderColor: c.border,
          padding: 16,
          shadowColor: c.navy,
          shadowOpacity: scheme === 'dark' ? 0.4 : 0.08,
          shadowRadius: 10,
          shadowOffset: { width: 0, height: 4 },
          elevation: 2,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function IconBadge({ name, size = 18 }: { name: string; size?: number }) {
  const { c } = useTheme();
  return (
    <View style={{ width: 34, height: 34, borderRadius: 12, backgroundColor: c.primaryLight, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={name} size={size} color={c.primaryDeep} />
    </View>
  );
}

export function SectionTitle({ icon, title, action }: { icon?: string; title: string; action?: React.ReactNode }) {
  return (
    <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 10, marginBottom: 12 }}>
      {icon ? <IconBadge name={icon} /> : null}
      <Txt size={17} weight="bold" style={{ flex: 1 }}>{title}</Txt>
      {action}
    </View>
  );
}

/* ---------------------------------------------------------------- button */
export function Btn({
  label, onPress, variant = 'primary', size = 'md', disabled, loading, icon, style, labelColor,
}: {
  label: string; onPress?: () => void; labelColor?: string;
  variant?: 'primary' | 'navy' | 'ghost' | 'white' | 'outline';
  size?: 'sm' | 'md'; disabled?: boolean; loading?: boolean; icon?: string; style?: StyleProp<ViewStyle>;
}) {
  const { c } = useTheme();
  const bg =
    variant === 'primary' ? c.primary : variant === 'navy' ? c.navy : variant === 'white' ? c.white : 'transparent';
  const fg = labelColor || (variant === 'primary' ? c.onPrimary : variant === 'navy' ? '#FFFFFF' : variant === 'white' ? c.navy : c.text);
  return (
    <Pressable
      onPress={disabled || loading ? undefined : onPress}
      style={({ pressed }) => [
        {
          backgroundColor: bg,
          borderWidth: variant === 'outline' ? 1 : 0,
          borderColor: c.border,
          borderRadius: radius.pill,
          paddingVertical: size === 'sm' ? 8 : 13,
          paddingHorizontal: size === 'sm' ? 14 : 20,
          flexDirection: 'row-reverse',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          opacity: disabled ? 0.55 : pressed ? 0.85 : 1,
        },
        style,
      ]}
    >
      {loading ? <ActivityIndicator size="small" color={fg} /> : null}
      {icon && !loading ? <Icon name={icon} size={16} color={fg} /> : null}
      <Txt size={size === 'sm' ? 12.5 : 15} weight="bold" color={fg} align="center">{label}</Txt>
    </Pressable>
  );
}

/* ------------------------------------------------------------------ chip */
export function Chip({ label, tone = 'soft' }: { label: string; tone?: 'soft' | 'muted' }) {
  const { c } = useTheme();
  return (
    <View style={{ backgroundColor: tone === 'muted' ? c.bg : c.primaryLight, paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.pill, borderWidth: 1, borderColor: c.border }}>
      <Txt size={11.5} weight="medium" color={tone === 'muted' ? c.textSecondary : c.onSoft}>{label}</Txt>
    </View>
  );
}

export function StatusPill({ label, tone }: { label: string; tone: 'pending' | 'ok' | 'muted' }) {
  const { c } = useTheme();
  const bg = tone === 'ok' ? c.successBg : tone === 'muted' ? c.bg : c.primaryLight;
  const fg = tone === 'ok' ? c.successText : tone === 'muted' ? c.textSecondary : c.onSoft;
  return (
    <View style={{ backgroundColor: bg, paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.pill }}>
      <Txt size={11.5} weight="bold" color={fg} align="center">{label}</Txt>
    </View>
  );
}

/* ----------------------------------------------------------------- stars */
export function Stars({ value, size = 13, onChange }: { value: number; size?: number; onChange?: (v: number) => void }) {
  const { c } = useTheme();
  return (
    <View style={{ flexDirection: 'row-reverse', gap: 2 }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Pressable key={i} disabled={!onChange} onPress={() => onChange?.(i)} hitSlop={6}>
          <Icon name="star" size={onChange ? 30 : size} color={i <= Math.round(value) ? c.primary : c.border} />
        </Pressable>
      ))}
    </View>
  );
}

/* ---------------------------------------------------------------- avatar */
export function Avatar({ name, slug, size = 44, available }: { name: string; slug?: string; size?: number; available?: boolean }) {
  const { c } = useTheme();
  const tones: Record<string, [string, string]> = {
    sabaka: ['#DBEAFE', '#1D4ED8'], kahraba: ['#FFEDD5', '#C2410C'], takyeef: ['#CCFBF1', '#0F766E'],
    nagara: ['#FDE8D7', '#9A3412'], dehanat: ['#EDE9FE', '#6D28D9'], aluminum: ['#E2E8F0', '#334155'],
    mahara: ['#FEE2E2', '#B91C1C'], tanzif: ['#DCFCE7', '#15803D'],
  };
  const [bg, fg] = tones[slug || ''] || ['#E8EDF5', '#1E293B'];
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <Txt size={size * 0.42} weight="bold" color={fg} align="center">{String(name || '؟').trim().charAt(0) || '؟'}</Txt>
      {available ? (
        <View style={{ position: 'absolute', bottom: -1, left: -1, width: 16, height: 16, borderRadius: 8, backgroundColor: c.success, borderWidth: 2, borderColor: c.white, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="check" size={8} color="#FFFFFF" />
        </View>
      ) : null}
    </View>
  );
}

/* ----------------------------------------------------------------- field */
export function Field({ label, hint, error, children }: { label?: string; hint?: string; error?: string; children: React.ReactNode }) {
  const { c } = useTheme();
  return (
    <View style={{ gap: 6 }}>
      {label ? (
        <View style={{ flexDirection: 'row-reverse', gap: 6, alignItems: 'baseline' }}>
          <Txt size={13} weight="bold">{label}</Txt>
          {hint ? <Txt size={11.5} color={c.textSecondary}>{hint}</Txt> : null}
        </View>
      ) : null}
      {children}
      {error ? <Txt size={11.5} color="#DC2626">{error}</Txt> : null}
    </View>
  );
}

export function Input(props: TextInputProps & { invalid?: boolean }) {
  const { c } = useTheme();
  const { invalid, style, ...rest } = props;
  return (
    <TextInput
      placeholderTextColor={c.textSecondary}
      {...rest}
      style={[
        {
          fontFamily: font.regular, fontSize: 14.5, color: c.text, textAlign: 'right',
          backgroundColor: c.bg, borderWidth: 1, borderColor: invalid ? '#DC2626' : c.border,
          borderRadius: radius.sm, paddingHorizontal: 14, paddingVertical: Platform.OS === 'ios' ? 13 : 10,
        },
        style,
      ]}
    />
  );
}

/* ----------------------------------------------------------------- toast */
type ToastMsg = { id: number; text: string; error?: boolean };
const ToastCtx = createContext<{ show: (t: string, error?: boolean) => void }>({ show: () => {} });
export function useToast() {
  return useContext(ToastCtx);
}
export function ToastHost({ children }: { children: React.ReactNode }) {
  const { c } = useTheme();
  const [items, setItems] = useState<ToastMsg[]>([]);
  const show = useCallback((text: string, error?: boolean) => {
    const id = Date.now() + Math.random();
    setItems((p) => [...p, { id, text, error }]);
    setTimeout(() => setItems((p) => p.filter((x) => x.id !== id)), 3800);
  }, []);
  return (
    <ToastCtx.Provider value={{ show }}>
      {children}
      <View pointerEvents="none" style={{ position: 'absolute', bottom: 24, left: 0, right: 0, alignItems: 'center', gap: 8 }}>
        {items.map((t) => (
          <View key={t.id} style={{ maxWidth: '92%', backgroundColor: t.error ? '#7F1D1D' : c.navy, paddingHorizontal: 16, paddingVertical: 11, borderRadius: radius.pill, flexDirection: 'row-reverse', alignItems: 'center', gap: 8 }}>
            <Icon name={t.error ? 'alert' : 'check'} size={15} color="#FFFFFF" />
            <Txt size={13} weight="medium" color="#FFFFFF">{t.text}</Txt>
          </View>
        ))}
      </View>
    </ToastCtx.Provider>
  );
}

/* ------------------------------------------------------------ states */
export function Loader({ text = 'بنجهز البيانات…' }: { text?: string }) {
  const { c } = useTheme();
  return (
    <View style={{ paddingVertical: 44, alignItems: 'center', gap: 10 }}>
      <ActivityIndicator color={c.primary} />
      <Txt size={13} color={c.textSecondary} align="center">{text}</Txt>
    </View>
  );
}

export function Empty({ icon = 'info', title, text, actionLabel, onAction }: { icon?: string; title: string; text?: string; actionLabel?: string; onAction?: () => void }) {
  const { c } = useTheme();
  return (
    <Card style={{ alignItems: 'center', paddingVertical: 30, gap: 10 }}>
      <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: c.primaryLight, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={24} color={c.primaryDeep} />
      </View>
      <Txt size={16} weight="bold" align="center">{title}</Txt>
      {text ? <Txt size={13} color={c.textSecondary} align="center">{text}</Txt> : null}
      {actionLabel ? <Btn label={actionLabel} onPress={onAction} size="sm" style={{ marginTop: 4 }} /> : null}
    </Card>
  );
}

export const styles = StyleSheet.create({});
