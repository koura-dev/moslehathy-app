import React, { useEffect, useRef } from 'react';
import { Animated, Image, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../theme/ThemeContext';
import { useAuth } from '../store/auth';
import { Txt } from '../ui/kit';

export default function Splash() {
  const nav = useNavigation<any>();
  const { ready, session } = useAuth();
  const { c, scheme } = useTheme();
  const isDark = scheme === 'dark';
  const scaleAnim = useRef(new Animated.Value(0.85)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, { toValue: 1, friction: 6, tension: 40, useNativeDriver: true }),
      Animated.timing(opacityAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
    ]).start();

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.07, duration: 1000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [scaleAnim, opacityAnim, pulseAnim]);

  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => {
      nav.reset({ index: 0, routes: [{ name: session ? 'Tabs' : 'Login' }] });
    }, 1200);
    return () => clearTimeout(t);
  }, [ready, session, nav]);

  return (
    <View style={{ flex: 1, backgroundColor: c.navy, alignItems: 'center', justifyContent: 'center', gap: 22 }}>
      <Animated.View style={{ transform: [{ scale: Animated.multiply(scaleAnim, pulseAnim) }], opacity: opacityAnim, alignItems: 'center', justifyContent: 'center' }}>
        <Image
          source={isDark ? require('../../assets/img/logo-mark-dark.svg') : require('../../assets/img/logo-mark.png')}
          style={{ width: 160, height: 160 }}
          resizeMode="contain"
        />
      </Animated.View>
      <View style={{ alignItems: 'center', gap: 6 }}>
        <Txt size={28} weight="black" color="#FFFFFF" align="center">المصلحتي</Txt>
        <Txt size={14} color="#FFC39A" align="center">بين الصنايعي والعميل</Txt>
      </View>
    </View>
  );
}
