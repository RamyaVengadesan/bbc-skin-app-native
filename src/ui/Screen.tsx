import { BottomTabBarHeightContext } from '@react-navigation/bottom-tabs';
import React, { ReactNode, useContext, useRef, useState } from 'react';
import { NativeScrollEvent, NativeSyntheticEvent, Platform, Pressable, RefreshControl, ScrollView, StyleProp, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MAX_CONTENT, useR } from '../lib/responsive';
import { C } from '../theme';
import { KbAvoid } from './KbAvoid';
import { Icon } from './Icon';

/**
 * Standard screen shell: header slot, scrollable content column (centred and width-limited on tablets),
 * keyboard handling and a scroll-to-top button. Bottom tab bar is rendered by the navigator.
 */
export function Screen({ header, children, scroll = true, pad = 12, bg = C.canvas, bottomInset, contentStyle, onRefresh, topBtn = true, keyboard = true, bottomBar }: {
  header?: ReactNode; children: ReactNode; scroll?: boolean; pad?: number; bg?: string; bottomInset?: boolean; contentStyle?: StyleProp<ViewStyle>;
  onRefresh?: () => void; topBtn?: boolean; keyboard?: boolean; bottomBar?: ReactNode;
}) {
  const ins = useSafeAreaInsets();
  const { sp } = useR();
  // inside the tab navigator the tab bar already clears the system navigation bar; everywhere else the screen must
  const inTabs = useContext(BottomTabBarHeightContext) !== undefined;
  const safeBottom = inTabs ? 0 : ins.bottom;
  const ref = useRef<any>(null);
  const [showTop, setShowTop] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => setShowTop(e.nativeEvent.contentOffset.y > 480);
  const body = scroll ? (
    <ScrollView ref={ref} onScroll={topBtn ? onScroll : undefined} scrollEventThrottle={64} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
      contentContainerStyle={[{ paddingTop: sp(pad), paddingBottom: sp(pad) + 8 + safeBottom, paddingLeft: sp(pad) + ins.left, paddingRight: sp(pad) + ins.right, alignSelf: 'center', width: '100%', maxWidth: MAX_CONTENT }, contentStyle]}
      refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); onRefresh(); setTimeout(() => setRefreshing(false), 600); }} colors={[C.navy]} /> : undefined}>
      {children}
    </ScrollView>
  ) : <View style={{ flex: 1, width: '100%', maxWidth: MAX_CONTENT, alignSelf: 'center' }}>{children}</View>;
  return (
    <View style={{ flex: 1, backgroundColor: bg }}>
      {header}
      <KbAvoid>
        <View style={{ flex: 1 }}>
          {body}
          {scroll && topBtn && showTop ? (
            <Pressable onPress={() => ref.current?.scrollTo({ y: 0, animated: true })} accessibilityLabel="Scroll to top"
              style={{ position: 'absolute', right: 14, bottom: 14 + safeBottom, width: 42, height: 42, borderRadius: 21, backgroundColor: C.navy, alignItems: 'center', justifyContent: 'center', elevation: 4 }}>
              <Icon name="up" size={20} color="#fff" />
            </Pressable>
          ) : null}
        </View>
        {bottomBar}
      </KbAvoid>
    </View>
  );
}