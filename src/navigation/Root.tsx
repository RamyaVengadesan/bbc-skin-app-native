import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DefaultTheme, NavigationContainer, getFocusedRouteNameFromRoute, useFocusEffect } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, View } from 'react-native';
import { AdminHomeScreen, AdminMembersScreen, AdminSettingsScreen, ApprovalsScreen, ContentFormScreen, MemberCreatedScreen, MembershipsScreen, ReportsScreen, UpdatesScreen } from '../screens/admin/Admin';
import { ExpiredScreen, PendingScreen, RejectedScreen, SuspendedScreen } from '../screens/auth/Status';
import { PayGatewayScreen, RenewScreen } from '../screens/auth/Gateway';
import { ForgotScreen, LoginScreen } from '../screens/auth/Login';
import { RegisterScreen } from '../screens/auth/Register';
import { BootScreen, SplashScreen } from '../screens/auth/Welcome';
import { CatalogueScreen, EditProfileScreen, MyProfileScreen, NotificationsScreen, PlanScreen, SettingsScreen } from '../screens/member/Account';
import { DirectoryScreen } from '../screens/member/Directory';
import { AlbumScreen, EventDetailScreen, EventsScreen } from '../screens/member/Events';
import { HomeScreen } from '../screens/member/Home';
import { AnnouncementsScreen, LearningScreen, ResourceScreen } from '../screens/member/Learning';
import { CommunityScreen } from '../screens/shared/Community';
import { GroupInfoScreen } from '../screens/shared/GroupInfo';
import { ProfileScreen } from '../screens/shared/Profile';
import { isAdmin, isPend, liveMember, useApp, useMe } from '../store/app';
import { toast } from '../store/toast';
import { C } from '../theme';
import type { FeatureKey } from '../types';
import { Header } from '../ui/Header';
import { Icon } from '../ui/Icon';
import { Btn, T } from '../ui/kit';
import { Screen } from '../ui/Screen';
import { useGo } from './useGo';
import { TabBar } from './TabBar';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function Restricted({ feat }: { feat: string }) {
  const { go } = useGo();
  return (
    <Screen header={<Header title="Access restricted" back />}>
      <View style={{ alignItems: 'center', padding: 28, gap: 10 }}>
        <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: C.errBg, alignItems: 'center', justifyContent: 'center' }}><Icon name="lock" size={32} color={C.err} /></View>
        <T v="h2" center>{feat} is restricted</T>
        <T v="small" center>BBC Skin has turned off your access to this feature. Please contact the BBC Skin team if you think this is a mistake.</T>
        <Btn title="Go to Home" onPress={() => go('Home')} style={{ alignSelf: 'stretch' }} />
      </View>
    </Screen>
  );
}
const LABEL: Record<FeatureKey, string> = { chat: 'Community chat', dir: 'Member directory', events: 'Events', learn: 'Learning hub' };
function gate<P extends object>(feat: FeatureKey, Comp: React.ComponentType<P>) {
  return function Gated(props: P) {
    const me = useMe();
    if (me?.restrict?.[feat]) return <Restricted feat={LABEL[feat]} />;
    return <Comp {...props} />;
  };
}
const GChat = gate('chat', CommunityScreen);
const GDir = gate('dir', DirectoryScreen);
const GEvents = gate('events', EventsScreen);
const GEvent = gate('events', EventDetailScreen);
const GAlbum = gate('events', AlbumScreen);
const GLearn = gate('learn', LearningScreen);
const GRes = gate('learn', ResourceScreen);

/**
 * Android back: go to Home first, then press twice to exit.
 * `navigation` / `route` belong to the "Main" stack screen that hosts the tabs, so the active tab is read from the
 * nested state with getFocusedRouteNameFromRoute and Home is reached with navigate('Main', { screen }).
 */
function useBackToExit(homeName: string, navigation: any, route: any) {
  const last = useRef(0);
  useFocusEffect(useCallback(() => {
    const h = BackHandler.addEventListener('hardwareBackPress', () => {
      const cur = getFocusedRouteNameFromRoute(route) ?? homeName;
      if (cur !== homeName) { navigation.navigate('Main', { screen: homeName }); return true; }
      if (Date.now() - last.current < 2000) { BackHandler.exitApp(); return true; }
      last.current = Date.now(); toast('Press back again to exit'); return true;
    });
    return () => h.remove();
  }, [navigation, route, homeName]));
}

function Tabs({ navigation, route }: any) {
  const admin = useApp(isAdmin);
  useBackToExit(admin ? 'AdminHome' : 'Home', navigation, route);
  return (
    <Tab.Navigator key={admin ? 'a' : 'm'} initialRouteName={admin ? 'AdminHome' : 'Home'} tabBar={(p) => <TabBar {...p} />} screenOptions={{ headerShown: false }}>
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Directory" component={GDir} />
      <Tab.Screen name="Events" component={GEvents} />
      <Tab.Screen name="MyProfile" component={MyProfileScreen} />
      <Tab.Screen name="AdminHome" component={AdminHomeScreen} />
      <Tab.Screen name="Approvals" component={ApprovalsScreen} />
      <Tab.Screen name="AdminMembers" component={AdminMembersScreen} />
      <Tab.Screen name="Updates" component={UpdatesScreen} />
    </Tab.Navigator>
  );
}

const common = { headerShown: false, animation: 'slide_from_right' as const };

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={common}>
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Forgot" component={ForgotScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="PayGateway" component={PayGatewayScreen} options={{ gestureEnabled: false }} />
    </Stack.Navigator>
  );
}
function MainStack() {
  return (
    <Stack.Navigator screenOptions={common}>
      <Stack.Screen name="Main" component={Tabs} options={{ animation: 'fade' }} />
      <Stack.Screen name="Community" component={GChat} />
      <Stack.Screen name="GroupInfo" component={GroupInfoScreen} />
      <Stack.Screen name="Profile" component={ProfileScreen} />
      <Stack.Screen name="EditProfile" component={EditProfileScreen} />
      <Stack.Screen name="MyCatalogue" component={CatalogueScreen} />
      <Stack.Screen name="EventDetail" component={GEvent} />
      <Stack.Screen name="Album" component={GAlbum} />
      <Stack.Screen name="Learning" component={GLearn} />
      <Stack.Screen name="Resource" component={GRes} />
      <Stack.Screen name="Announcements" component={AnnouncementsScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
      <Stack.Screen name="Plan" component={PlanScreen} />
      <Stack.Screen name="Renew" component={RenewScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="PayGateway" component={PayGatewayScreen} options={{ gestureEnabled: false }} />
      <Stack.Screen name="MemberCreated" component={MemberCreatedScreen} />
      <Stack.Screen name="Memberships" component={MembershipsScreen} />
      <Stack.Screen name="ContentForm" component={ContentFormScreen} />
      <Stack.Screen name="Reports" component={ReportsScreen} />
      <Stack.Screen name="AdminSettings" component={AdminSettingsScreen} />
    </Stack.Navigator>
  );
}
const single = (name: string, comp: React.ComponentType<any>, extra = false) => () => (
  <Stack.Navigator screenOptions={common}>
    <Stack.Screen name={name} component={comp} />
    {extra ? <><Stack.Screen name="Renew" component={RenewScreen} /><Stack.Screen name="PayGateway" component={PayGatewayScreen} options={{ gestureEnabled: false }} /></> : null}
  </Stack.Navigator>
);
const PendingStack = single('Pending', PendingScreen);
const RejectedStack = single('Rejected', RejectedScreen);
const SuspendedStack = single('Suspended', SuspendedScreen);
const ExpiredStack = single('Expired', ExpiredScreen, true);

const theme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: C.canvas, primary: C.navy } };

export function Root() {
  const me = useMe();
  const [hydrated, setHydrated] = useState(useApp.persist.hasHydrated());
  const [boot, setBoot] = useState(true);
  useEffect(() => {
    const un = useApp.persist.onFinishHydration(() => setHydrated(true));
    if (useApp.persist.hasHydrated()) setHydrated(true);
    const t = setTimeout(() => setBoot(false), 1100);
    return () => { un(); clearTimeout(t); };
  }, []);
  useEffect(() => { if (hydrated) useApp.getState().boot(); }, [hydrated]);
  if (!hydrated || boot) return <BootScreen />;
  let Body: React.ComponentType = AuthStack, key = 'auth';
  if (me) {
    if (me.status === 'suspended') { Body = SuspendedStack; key = 'sus'; }
    else if (me.status === 'rejected') { Body = RejectedStack; key = 'rej'; }
    else if (me.role !== 'BBC Skin Admin' && isPend(me)) { Body = PendingStack; key = 'pend'; }
    else if (!liveMember(me)) { Body = ExpiredStack; key = 'exp'; }
    else { Body = MainStack; key = 'main' + me.id; }
  }
  return <NavigationContainer theme={theme} key={key}><Body /></NavigationContainer>;
}