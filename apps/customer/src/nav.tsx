import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator, BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from './theme/ThemeContext';
import { Icon, PhosphorIcon } from './components/Icon';
import { font } from './theme/tokens';
import Splash from './screens/Splash';
import Login from './screens/Login';
import Signup from './screens/Signup';
import Home from './screens/Home';
import Services from './screens/Services';
import Pros from './screens/Pros';
import Pro from './screens/Pro';
import Booking from './screens/Booking';
import Orders from './screens/Orders';
import Review from './screens/Review';
import Payment from './screens/Payment';
import Profile from './screens/Profile';
import Contact from './screens/Contact';
import About from './screens/About';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const TAB_ICON: Record<string, string> = { Home: 'home', Services: 'grid', Pros: 'wrench', Orders: 'list', Profile: 'user' };
const TAB_LABEL: Record<string, string> = { Home: 'الرئيسية', Services: 'الخدمات', Pros: 'الفنيين', Orders: 'طلباتي', Profile: 'حسابي' };

function FuturisticTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const { c, scheme } = useTheme();
  const insets = useSafeAreaInsets();
  const isDark = scheme === 'dark';

  return (
    <View style={[styles.barWrapper, { paddingBottom: Platform.OS === 'ios' ? Math.max(insets.bottom, 8) : 14 }]}>
      <View
        style={[
          styles.floatingDeck,
          {
            backgroundColor: isDark ? '#131C2E' : '#FFFFFF',
            borderColor: isDark ? 'rgba(249, 115, 22, 0.32)' : 'rgba(249, 115, 22, 0.18)',
            shadowColor: isDark ? '#F97316' : '#0F172A',
          },
        ]}
      >
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const label = TAB_LABEL[route.name] || route.name;
          const iconBase = TAB_ICON[route.name] || 'home';

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              style={({ pressed }) => [
                styles.tabButton,
                pressed && { opacity: 0.85, transform: [{ scale: 0.95 }] },
              ]}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
            >
              {isFocused && (
                <View
                  style={[
                    styles.activePill,
                    {
                      backgroundColor: isDark ? 'rgba(249, 115, 22, 0.22)' : '#FFF7ED',
                      borderColor: isDark ? 'rgba(249, 115, 22, 0.4)' : 'rgba(249, 115, 22, 0.25)',
                    },
                  ]}
                />
              )}
              {isFocused && <View style={styles.neonDot} />}

              <View style={styles.iconContainer}>
                <PhosphorIcon
                  name={iconBase + (isFocused ? '-fill' : '')}
                  size={21}
                  color={isFocused ? c.primary : (isDark ? '#94A3B8' : '#64748B')}
                />
              </View>

              <Text
                style={[
                  styles.tabLabelText,
                  {
                    color: isFocused ? c.primary : (isDark ? '#94A3B8' : '#64748B'),
                    fontFamily: isFocused ? font.black : font.bold,
                  },
                ]}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function Tabs() {
  return (
    <Tab.Navigator
      tabBar={(props) => <FuturisticTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="Home" component={Home} />
      <Tab.Screen name="Services" component={Services} />
      <Tab.Screen name="Pros" component={Pros} />
      <Tab.Screen name="Orders" component={Orders} />
      <Tab.Screen name="Profile" component={Profile} />
    </Tab.Navigator>
  );
}

const linking = {
  prefixes: ['moslehathy://', 'http://localhost:8080', 'http://localhost:19006'],
  config: {
    screens: {
      Splash: 'splash',
      Login: 'login',
      Signup: 'signup',
      Tabs: {
        screens: { Home: 'home', Services: 'services', Pros: 'pros', Orders: 'orders', Profile: 'profile' },
      },
      Pro: 'pro/:id',
      Booking: 'booking',
      Review: 'review/:id',
      Payment: 'pay/:id',
      Contact: 'contact',
    },
  },
};

export default function Nav() {
  const { c, scheme } = useTheme();
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const theme = {
    ...base,
    colors: { ...base.colors, primary: c.primary, background: c.bg, card: c.white, text: c.text, border: c.border, notification: c.primary },
  };
  return (
    <View style={{ flex: 1, direction: 'rtl', backgroundColor: c.bg } as any}>
      <NavigationContainer theme={theme} linking={Platform.OS === 'web' ? (linking as any) : undefined}>
        <Stack.Navigator screenOptions={{ headerShown: false, animation: 'fade', contentStyle: { backgroundColor: c.bg } }}>
          <Stack.Screen name="Splash" component={Splash} />
          <Stack.Screen name="Tabs" component={Tabs} />
          <Stack.Screen name="Login" component={Login} />
          <Stack.Screen name="Signup" component={Signup} />
          <Stack.Screen name="Pro" component={Pro} />
          <Stack.Screen name="Booking" component={Booking} />
          <Stack.Screen name="Review" component={Review} />
          <Stack.Screen name="Payment" component={Payment} />
          <Stack.Screen name="Contact" component={Contact} />
          <Stack.Screen name="About">{() => <About appName="المصلحتي" />}</Stack.Screen>
        </Stack.Navigator>
      </NavigationContainer>
    </View>
  );
}

const styles = StyleSheet.create({
  barWrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  floatingDeck: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-around',
    width: '94%',
    maxWidth: 440,
    height: 68,
    borderRadius: 34,
    borderWidth: 1.5,
    paddingHorizontal: 6,
    elevation: 14,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 18,
  },
  tabButton: {
    flex: 1,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    borderRadius: 26,
  },
  activePill: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: 26,
    borderWidth: 1,
  },
  neonDot: {
    position: 'absolute',
    top: 4,
    width: 14,
    height: 3,
    borderRadius: 2,
    backgroundColor: '#F97316',
  },
  iconContainer: {
    marginBottom: 2,
  },
  tabLabelText: {
    fontSize: 10.5,
    textAlign: 'center',
  },
});
