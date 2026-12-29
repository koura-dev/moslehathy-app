import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator, Animated, Platform, Pressable, StyleSheet, Text, TextInput,
  TextInputProps, View, ViewStyle, TextStyle, StyleProp,
} from 'react-native';
import { useTheme, ThemeMode } from '../theme/ThemeContext';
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
      style={[
        {
          fontFamily: font[weight],
          fontSize: size,
          color: color || c.text,
          textAlign: align,
          lineHeight: Math.round(size * 1.55),
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

/* ----------------------------------------------------------------- cards */
export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const { c, scheme } = useTheme();
  const isDark = scheme === 'dark';
  return (
    <View
      style={[
        {
          backgroundColor: c.white,
          borderRadius: radius.md,
          borderWidth: 1.2,
          borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : c.border,
          padding: 16,
          shadowColor: isDark ? '#000000' : c.navy,
          shadowOpacity: isDark ? 0.35 : 0.06,
          shadowRadius: 14,
          shadowOffset: { width: 0, height: 6 },
          elevation: 3,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function IconBadge({ name, size = 18 }: { name: string; size?: number }) {
  const { c, scheme } = useTheme();
  const isDark = scheme === 'dark';
  return (
    <View
      style={{
        width: 40,
        height: 40,
        borderRadius: 14,
        backgroundColor: c.primaryLight,
        borderWidth: 1,
        borderColor: isDark ? 'rgba(249, 115, 22, 0.28)' : 'rgba(249, 115, 22, 0.2)',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Icon name={name} size={size} color={c.primary} />
    </View>
  );
}

export function SectionTitle({ icon, title, action }: { icon?: string; title: string; action?: React.ReactNode }) {
  return (
    <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 10, marginBottom: 12 }}>
      {icon ? <IconBadge name={icon} /> : null}
      <Txt size={17.5} weight="black" style={{ flex: 1 }}>{title}</Txt>
      {action}
    </View>
  );
}

/* --------------------------------------------------- availability switch 2027 */
export function AvailabilitySwitch({
  value,
  onValueChange,
  disabled,
  loading,
}: {
  value: boolean;
  onValueChange: (v: boolean) => void;
  disabled?: boolean;
  loading?: boolean;
}) {
  const { scheme } = useTheme();
  const isDark = scheme === 'dark';
  const activeColor = '#10B981';

  return (
    <Pressable
      onPress={() => !disabled && !loading && onValueChange(!value)}
      disabled={disabled || loading}
      hitSlop={8}
      style={({ pressed }) => [
        {
          width: 56,
          height: 30,
          borderRadius: 15,
          backgroundColor: value
            ? activeColor
            : (isDark ? 'rgba(255, 255, 255, 0.12)' : '#E2E8F0'),
          borderWidth: 1.5,
          borderColor: value
            ? 'rgba(16, 185, 129, 0.8)'
            : (isDark ? 'rgba(255, 255, 255, 0.2)' : '#CBD5E1'),
          padding: 2.5,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: value ? 'flex-end' : 'flex-start',
          opacity: disabled ? 0.6 : pressed ? 0.88 : 1,
          shadowColor: value ? activeColor : '#000000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: value ? 0.4 : 0.1,
          shadowRadius: 6,
          elevation: value ? 4 : 1,
        },
      ]}
    >
      <View
        style={{
          width: 22,
          height: 22,
          borderRadius: 11,
          backgroundColor: value ? '#FFFFFF' : (isDark ? '#94A3B8' : '#64748B'),
          alignItems: 'center',
          justifyContent: 'center',
          shadowColor: '#000000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.25,
          shadowRadius: 3,
          elevation: 3,
        }}
      >
        {loading ? (
          <ActivityIndicator size="small" color={value ? activeColor : '#FFFFFF'} />
        ) : (
          <View
            style={{
              width: 6,
              height: 6,
              borderRadius: 3,
              backgroundColor: value ? activeColor : '#FFFFFF',
            }}
          />
        )}
      </View>
    </Pressable>
  );
}

/* ----------------------------------------------------------- theme toggle */
export function ThemeToggle({ compact = false, onDarkHeader }: { compact?: boolean; onDarkHeader?: boolean }) {
  const { c, scheme, mode, setMode, toggleTheme } = useTheme();
  const isDark = scheme === 'dark';
  const slideAnim = useRef(new Animated.Value(isDark ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(slideAnim, {
      toValue: isDark ? 1 : 0,
      friction: 7,
      tension: 50,
      useNativeDriver: true,
    }).start();
  }, [isDark, slideAnim]);

  if (compact) {
    const translateX = slideAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [2, 24],
    });

    const isHeaderDark = onDarkHeader || isDark;

    return (
      <Pressable
        onPress={toggleTheme}
        hitSlop={8}
        style={({ pressed }) => [
          {
            width: 52,
            height: 28,
            borderRadius: 14,
            backgroundColor: isHeaderDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(15, 23, 42, 0.07)',
            borderWidth: 1.2,
            borderColor: isHeaderDark ? 'rgba(249, 115, 22, 0.45)' : 'rgba(249, 115, 22, 0.35)',
            padding: 2,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            position: 'relative',
            overflow: 'hidden',
            opacity: pressed ? 0.85 : 1,
            shadowColor: '#F97316',
            shadowOffset: { width: 0, height: 3 },
            shadowOpacity: isHeaderDark ? 0.3 : 0.12,
            shadowRadius: 5,
            elevation: 2,
          },
        ]}
      >
        <View style={{ width: 22, height: 22, alignItems: 'center', justifyContent: 'center', zIndex: 2 }}>
          <Icon name="sun" size={12.5} color={isDark ? (isHeaderDark ? '#94A3B8' : '#64748B') : '#FFFFFF'} />
        </View>
        <View style={{ width: 22, height: 22, alignItems: 'center', justifyContent: 'center', zIndex: 2 }}>
          <Icon name="moon" size={12.5} color={isDark ? '#FFFFFF' : (isHeaderDark ? '#94A3B8' : '#64748B')} />
        </View>

        <Animated.View
          style={{
            position: 'absolute',
            top: 2,
            left: 0,
            width: 22,
            height: 22,
            borderRadius: 11,
            backgroundColor: c.primary,
            transform: [{ translateX }],
            shadowColor: '#F97316',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.4,
            shadowRadius: 4,
            elevation: 4,
            zIndex: 1,
          }}
        />
      </Pressable>
    );
  }

  const options: { id: ThemeMode; label: string; icon: string }[] = [
    { id: 'light', label: 'فاتح', icon: 'sun' },
    { id: 'dark', label: 'داكن', icon: 'moon' },
    { id: 'system', label: 'تلقائي', icon: 'phone' },
  ];

  return (
    <Card style={{ gap: 12 }}>
      <SectionTitle icon={isDark ? 'moon' : 'sun'} title="مظهر التطبيق" />
      <View
        style={{
          flexDirection: 'row-reverse',
          backgroundColor: isDark ? '#17243B' : '#F1F5F9',
          borderRadius: radius.pill,
          padding: 4,
          borderWidth: 1,
          borderColor: isDark ? 'rgba(255,255,255,0.08)' : c.border,
        }}
      >
        {options.map((opt) => {
          const isActive = mode === opt.id;
          return (
            <Pressable
              key={opt.id}
              onPress={() => setMode(opt.id)}
              style={({ pressed }) => [
                {
                  flex: 1,
                  paddingVertical: 9,
                  borderRadius: radius.pill,
                  flexDirection: 'row-reverse',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  backgroundColor: isActive ? c.primary : 'transparent',
                  opacity: pressed ? 0.85 : 1,
                  shadowColor: isActive ? c.primary : 'transparent',
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: isActive ? 0.3 : 0,
                  shadowRadius: 6,
                  elevation: isActive ? 3 : 0,
                },
              ]}
            >
              <Icon name={opt.icon} size={15} color={isActive ? '#FFFFFF' : c.textSecondary} />
              <Txt size={12.5} weight="bold" color={isActive ? '#FFFFFF' : c.textSecondary} align="center">
                {opt.label}
              </Txt>
            </Pressable>
          );
        })}
      </View>
    </Card>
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
  const { c, scheme } = useTheme();
  const isDark = scheme === 'dark';
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scale, { toValue: 0.96, speed: 30, bounciness: 6, useNativeDriver: true }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, { toValue: 1, speed: 22, bounciness: 8, useNativeDriver: true }).start();
  };

  const bg =
    variant === 'primary'
      ? c.primary
      : variant === 'navy'
      ? (isDark ? '#1E2C45' : c.navy)
      : variant === 'white'
      ? c.white
      : 'transparent';

  const fg =
    labelColor ||
    (variant === 'primary'
      ? c.onPrimary
      : variant === 'navy'
      ? '#FFFFFF'
      : variant === 'white'
      ? c.navy
      : c.text);

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        onPress={disabled || loading ? undefined : onPress}
        onPressIn={disabled || loading ? undefined : handlePressIn}
        onPressOut={disabled || loading ? undefined : handlePressOut}
        style={({ pressed }) => [
          {
            backgroundColor: bg,
            borderWidth: variant === 'outline' ? 1.2 : 0,
            borderColor: variant === 'outline' ? (isDark ? 'rgba(255, 255, 255, 0.18)' : c.border) : 'transparent',
            borderRadius: radius.pill,
            paddingVertical: size === 'sm' ? 9 : 14,
            paddingHorizontal: size === 'sm' ? 16 : 22,
            flexDirection: 'row-reverse',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            opacity: disabled ? 0.55 : pressed ? 0.92 : 1,
            shadowColor: variant === 'primary' ? c.primary : 'transparent',
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: variant === 'primary' ? (isDark ? 0.45 : 0.28) : 0,
            shadowRadius: 12,
            elevation: variant === 'primary' ? 5 : 0,
          },
          style,
        ]}
      >
        {loading ? <ActivityIndicator size="small" color={fg} /> : null}
        {icon && !loading ? <Icon name={icon} size={size === 'sm' ? 15 : 18} color={fg} /> : null}
        <Txt size={size === 'sm' ? 12.5 : 15} weight="bold" color={fg} align="center">{label}</Txt>
      </Pressable>
    </Animated.View>
  );
}

/* ------------------------------------------------------------------ chip */
export function Chip({ label, tone = 'soft' }: { label: string; tone?: 'soft' | 'muted' }) {
  const { c, scheme } = useTheme();
  const isDark = scheme === 'dark';
  return (
    <View
      style={{
        backgroundColor: tone === 'muted' ? (isDark ? 'rgba(255,255,255,0.06)' : c.bg) : c.primaryLight,
        paddingHorizontal: 12,
        paddingVertical: 5,
        borderRadius: radius.pill,
        borderWidth: 1,
        borderColor: tone === 'muted' ? c.border : (isDark ? 'rgba(249, 115, 22, 0.3)' : c.roseBorder),
      }}
    >
      <Txt size={11.5} weight="bold" color={tone === 'muted' ? c.textSecondary : c.onSoft}>{label}</Txt>
    </View>
  );
}

export function StatusPill({ label, tone }: { label: string; tone: 'pending' | 'ok' | 'muted' }) {
  const { c, scheme } = useTheme();
  const isDark = scheme === 'dark';
  const bg = tone === 'ok' ? c.successBg : tone === 'muted' ? (isDark ? 'rgba(255,255,255,0.06)' : c.bg) : c.primaryLight;
  const fg = tone === 'ok' ? c.successText : tone === 'muted' ? c.textSecondary : c.onSoft;
  const dotColor = tone === 'ok' ? (isDark ? '#34D399' : '#059669') : tone === 'muted' ? '#94A3B8' : '#F97316';

  return (
    <View
      style={{
        backgroundColor: bg,
        paddingHorizontal: 12,
        paddingVertical: 5,
        borderRadius: radius.pill,
        flexDirection: 'row-reverse',
        alignItems: 'center',
        gap: 6,
        borderWidth: 1,
        borderColor: tone === 'ok' ? (isDark ? 'rgba(16,185,129,0.3)' : 'rgba(5,150,105,0.2)') : tone === 'muted' ? c.border : (isDark ? 'rgba(249,115,22,0.3)' : c.roseBorder),
      }}
    >
      <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: dotColor }} />
      <Txt size={11.5} weight="black" color={fg} align="center">{label}</Txt>
    </View>
  );
}

/* ----------------------------------------------------------------- stars */
export function Stars({ value, size = 14, onChange }: { value: number; size?: number; onChange?: (v: number) => void }) {
  const { c, scheme } = useTheme();
  const isDark = scheme === 'dark';
  return (
    <View style={{ flexDirection: 'row-reverse', gap: 3 }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Pressable key={i} disabled={!onChange} onPress={() => onChange?.(i)} hitSlop={6}>
          <Icon name="star" size={onChange ? 30 : size} color={i <= Math.round(value) ? '#F59E0B' : (isDark ? 'rgba(255,255,255,0.16)' : c.border)} />
        </Pressable>
      ))}
    </View>
  );
}

/* ---------------------------------------------------------------- avatar */
export function Avatar({ name, slug, size = 46, available }: { name: string; slug?: string; size?: number; available?: boolean }) {
  const { c } = useTheme();
  const tones: Record<string, [string, string]> = {
    sabaka: ['#EFF6FF', '#1D4ED8'], kahraba: ['#FFF7ED', '#C2410C'], takyeef: ['#F0FDFA', '#0F766E'],
    nagara: ['#FEF3C7', '#B45309'], dehanat: ['#F5F3FF', '#6D28D9'], aluminum: ['#F1F5F9', '#334155'],
    mahara: ['#FEF2F2', '#B91C1C'], tanzif: ['#ECFDF5', '#047857'],
  };
  const [bg, fg] = tones[slug || ''] || ['#F1F5F9', '#334155'];
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <Txt size={size * 0.42} weight="black" color={fg} align="center">{String(name || '؟').trim().charAt(0) || '؟'}</Txt>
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
          <Txt size={13.5} weight="bold">{label}</Txt>
          {hint ? <Txt size={11.5} color={c.textSecondary}>{hint}</Txt> : null}
        </View>
      ) : null}
      {children}
      {error ? <Txt size={11.5} color="#EF4444">{error}</Txt> : null}
    </View>
  );
}

export function Input(props: TextInputProps & { invalid?: boolean }) {
  const { c, scheme } = useTheme();
  const isDark = scheme === 'dark';
  const { invalid, style, ...rest } = props;
  const [focused, setFocused] = useState(false);

  return (
    <TextInput
      placeholderTextColor={c.textMuted}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      {...rest}
      style={[
        {
          fontFamily: font.regular,
          fontSize: 14.5,
          color: c.text,
          textAlign: 'right',
          backgroundColor: isDark ? '#17243B' : c.bg,
          borderWidth: 1.5,
          borderColor: invalid ? '#EF4444' : focused ? c.primary : c.border,
          borderRadius: radius.sm,
          paddingHorizontal: 15,
          paddingVertical: Platform.OS === 'ios' ? 13 : 11,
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

function ToastItem({ text, error }: { text: string; error?: boolean }) {
  const { c, scheme } = useTheme();
  const isDark = scheme === 'dark';
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(anim, { toValue: 1, friction: 6, tension: 40, useNativeDriver: true }).start();
  }, [anim]);

  return (
    <Animated.View
      style={{
        opacity: anim,
        transform: [
          { translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) },
          { scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) },
        ],
        maxWidth: '92%',
        backgroundColor: error ? '#991B1B' : (isDark ? '#1E2C45' : c.navy),
        borderColor: error ? 'rgba(239,68,68,0.4)' : 'rgba(249,115,22,0.4)',
        borderWidth: 1.2,
        paddingHorizontal: 18,
        paddingVertical: 12,
        borderRadius: radius.pill,
        flexDirection: 'row-reverse',
        alignItems: 'center',
        gap: 10,
        shadowColor: error ? '#EF4444' : '#F97316',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.25,
        shadowRadius: 12,
        elevation: 8,
      }}
    >
      <Icon name={error ? 'alert' : 'check'} size={16} color="#FFFFFF" />
      <Txt size={13.5} weight="bold" color="#FFFFFF">{text}</Txt>
    </Animated.View>
  );
}

export function ToastHost({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastMsg[]>([]);
  const show = useCallback((text: string, error?: boolean) => {
    const id = Date.now() + Math.random();
    setItems((p) => [...p, { id, text, error }]);
    setTimeout(() => setItems((p) => p.filter((x) => x.id !== id)), 3800);
  }, []);
  return (
    <ToastCtx.Provider value={{ show }}>
      {children}
      <View pointerEvents="none" style={{ position: 'absolute', bottom: 92, left: 0, right: 0, alignItems: 'center', gap: 8 }}>
        {items.map((t) => (
          <ToastItem key={t.id} text={t.text} error={t.error} />
        ))}
      </View>
    </ToastCtx.Provider>
  );
}

/* ------------------------------------------------------------ states */
export function Loader({ text = 'بنجهز البيانات…' }: { text?: string }) {
  const { c } = useTheme();
  return (
    <View style={{ paddingVertical: 44, alignItems: 'center', gap: 12 }}>
      <ActivityIndicator color={c.primary} size="large" />
      <Txt size={13.5} color={c.textSecondary} align="center">{text}</Txt>
    </View>
  );
}

export function Empty({ icon = 'info', title, text, actionLabel, onAction }: { icon?: string; title: string; text?: string; actionLabel?: string; onAction?: () => void }) {
  const { c } = useTheme();
  return (
    <Card style={{ alignItems: 'center', paddingVertical: 32, gap: 12 }}>
      <View
        style={{
          width: 58,
          height: 58,
          borderRadius: 29,
          backgroundColor: c.primaryLight,
          borderWidth: 1,
          borderColor: 'rgba(249, 115, 22, 0.28)',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name={icon} size={26} color={c.primary} />
      </View>
      <Txt size={16.5} weight="black" align="center">{title}</Txt>
      {text ? <Txt size={13} color={c.textSecondary} align="center">{text}</Txt> : null}
      {actionLabel ? <Btn label={actionLabel} onPress={onAction} size="sm" style={{ marginTop: 6 }} /> : null}
    </Card>
  );
}

export const styles = StyleSheet.create({});
