import { useNavigation } from '@react-navigation/native';
import { useCallback } from 'react';

export const TAB_NAMES = ['Home', 'Directory', 'Events', 'MyProfile', 'AdminHome', 'Approvals', 'AdminMembers', 'Updates'];

/** One tiny navigation helper so screens never deal with nested navigator details. */
export function useGo() {
  const nav = useNavigation<any>();
  const go = useCallback((name: string, params?: Record<string, unknown>) => {
    if (TAB_NAMES.includes(name)) nav.navigate('Main', { screen: name, params });
    else nav.navigate(name, params);
  }, [nav]);
  const back = useCallback(() => { if (nav.canGoBack()) nav.goBack(); }, [nav]);
  return { go, back, nav, canBack: nav.canGoBack() as boolean };
}
