import React from 'react';
import { StyleSheet, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { ComponentType } from 'react';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import HomeScreen from '../screens/HomeScreen';
import DetailsScreen from '../screens/DetailsScreen';
import FavouritesScreen from '../screens/FavouritesScreen';
import ProfileScreen from '../screens/ProfileScreen';
import type { AuthStackParamList, HomeStackParamList, FavouritesStackParamList, TabParamList } from './types';
import { colors } from '../theme/tokens';
import { useAppSelector } from '../store/hooks';

const Auth = createNativeStackNavigator<AuthStackParamList>();
const Home = createNativeStackNavigator<HomeStackParamList>();
const Favourites = createNativeStackNavigator<FavouritesStackParamList>();
const Tabs = createBottomTabNavigator<TabParamList>();
const SafeLoginScreen = withSafeArea(LoginScreen);
const SafeRegisterScreen = withSafeArea(RegisterScreen);
const SafeHomeScreen = withSafeArea(HomeScreen);
const SafeFavouritesScreen = withSafeArea(FavouritesScreen);
const SafeProfileScreen = withSafeArea(ProfileScreen);
const stackOptions = {
  headerTintColor: colors.navy,
  headerTitleStyle: { fontWeight: '800' as const },
  headerStyle: { backgroundColor: colors.background },
  headerShadowVisible: false,
  contentStyle: { backgroundColor: colors.background },
};
function HomeFlow() { return <Home.Navigator screenOptions={stackOptions}><Home.Screen name="Explore" component={SafeHomeScreen} options={{ headerShown: false }} /><Home.Screen name="Details" component={DetailsScreen} options={{ title: 'Country details' }} /></Home.Navigator>; }
function FavouritesFlow() { return <Favourites.Navigator screenOptions={stackOptions}><Favourites.Screen name="FavouritesHome" component={SafeFavouritesScreen} options={{ headerShown: false }} /><Favourites.Screen name="Details" component={DetailsScreen} options={{ title: 'Country details' }} /></Favourites.Navigator>; }
function MainTabs() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.blue,
        tabBarInactiveTintColor: colors.muted,
        tabBarHideOnKeyboard: true,
        tabBarStyle: {
          position: 'absolute',
          left: 18,
          right: 18,
          bottom: Math.max(insets.bottom, 8) + 8,
          height: 68,
          paddingTop: 5,
          paddingBottom: 5,
          backgroundColor: colors.surfaceRaised,
          borderTopWidth: 0,
          borderRadius: 34,
          elevation: 10,
        },
        tabBarItemStyle: { minHeight: 54, borderRadius: 28, marginHorizontal: 4 },
        tabBarLabel: route.name === 'Favourites' ? 'Wishlist' : route.name,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
        tabBarIcon: ({ color, size, focused }) => (
          <View style={[styles.tabIcon, focused && styles.tabIconActive]}>
            <Feather
              name={route.name === 'Home' ? 'home' : route.name === 'Favourites' ? 'heart' : 'user'}
              size={size}
              color={focused ? colors.white : color}
            />
          </View>
        ),
      })}
    >
      <Tabs.Screen name="Home" component={HomeFlow} />
      <Tabs.Screen name="Favourites" component={FavouritesFlow} />
      <Tabs.Screen name="Profile" component={SafeProfileScreen} />
    </Tabs.Navigator>
  );
}
export default function AppNavigator() { const authenticated = useAppSelector(s => s.auth.isAuthenticated); return <NavigationContainer>{authenticated ? <MainTabs /> : <Auth.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}><Auth.Screen name="Login" component={SafeLoginScreen} /><Auth.Screen name="Register" component={SafeRegisterScreen} /></Auth.Navigator>}</NavigationContainer>; }
function withSafeArea<Props extends object>(Screen: ComponentType<Props>) {
  return function SafeAreaScreen(props: Props) {
    return (
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
        <Screen {...props} />
      </SafeAreaView>
    );
  };
}
const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  tabIcon: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 20 },
  tabIconActive: { backgroundColor: colors.blue },
});
