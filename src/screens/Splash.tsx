import React, { useEffect } from 'react';
import { Image, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../theme/ThemeContext';
import { useAuth } from '../store/auth';
import { Txt } from '../ui/kit';

export default function Splash() {
  const nav = useNavigation<any>();
  const { ready, session } = useAuth();
  const { c } = useTheme();

  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => {
      nav.reset({ index: 0, routes: [{ name: session ? 'Tabs' : 'Login' }] });
    }, 900);
    return () => clearTimeout(t);
  }, [ready, session, nav]);

  return (
    <View style={{ flex: 1, backgroundColor: c.navy, alignItems: 'center', justifyContent: 'center', gap: 18 }}>
      <View style={{ width: 108, height: 108, borderRadius: 30, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' }}>
        <Image source={require('../../assets/img/emblem.png')} style={{ width: 84, height: 84 }} resizeMode="contain" />
      </View>
      <View style={{ alignItems: 'center', gap: 6 }}>
        <Txt size={30} weight="black" color="#FFFFFF" align="center">المصلحتي</Txt>
        <Txt size={14} color="#FFC39A" align="center">صنايعي شاطر لباب بيتك</Txt>
      </View>
      <View style={{ position: 'absolute', bottom: 46, alignItems: 'center', gap: 6 }}>
        <Txt size={12} color="rgba(255,255,255,0.6)" align="center">نسخة معاينة — بيانات تجريبية</Txt>
      </View>
    </View>
  );
}
