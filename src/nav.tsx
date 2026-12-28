import React from 'react';
import { Platform, View } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useTheme } from './theme/ThemeContext';
import { Icon } from './components/Icon';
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
import Profile from './screens/Profile';
import Contact from './screens/Contact';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const TAB_ICON: Record<string, string> = { Home: 'home', Services: 'grid', Pros: 'wrench', Orders: 'list', Profile: 'user' };
const TAB_LABEL: Record<string, string> = { Home: 'الرئيسية', Services: 'الخدمات', Pros: 'الفنيين', Orders: 'طلباتي', Profile: 'حسابي' };

function Tabs() {
  const { c } = useTheme();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: c.primary,
        tabBarInactiveTintColor: c.textSecondary,
        tabBarStyle: { backgroundColor: c.white, borderTopColor: c.border, height: 62, paddingBottom: 6, paddingTop: 6 },
        tabBarLabelStyle: { fontFamily: font.bold, fontSize: 10.5 },
        tabBarIcon: ({ color }) => <Icon name={TAB_ICON[route.name]} size={21} color={color} />,
        tabBarLabel: TAB_LABEL[route.name],
      })}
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
    <View style={{ flex: 1, direction: 'rtl' } as any}>
      <NavigationContainer theme={theme} linking={Platform.OS === 'web' ? (linking as any) : undefined}>
        <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_left' }}>
          <Stack.Screen name="Splash" component={Splash} />
          <Stack.Screen name="Tabs" component={Tabs} />
          <Stack.Screen name="Login" component={Login} />
          <Stack.Screen name="Signup" component={Signup} />
          <Stack.Screen name="Pro" component={Pro} />
          <Stack.Screen name="Booking" component={Booking} />
          <Stack.Screen name="Review" component={Review} />
          <Stack.Screen name="Contact" component={Contact} />
        </Stack.Navigator>
      </NavigationContainer>
    </View>
  );
}
