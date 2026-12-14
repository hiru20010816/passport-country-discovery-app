import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Provider } from 'react-redux';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { store } from './src/store/store';
import AppNavigator from './src/navigation/AppNavigator';
import { loadFavourites, loadToken, loadUserProfile, removeToken, saveFavourites } from './src/utils/persistence';
import { setFavourites } from './src/features/favourites/favouritesSlice';
import { setSession } from './src/features/auth/authSlice';
import type { User, UserProfileChanges } from './src/features/auth/authSlice';
import { colors } from './src/theme/tokens';

function Bootstrap() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        store.dispatch(setFavourites(await loadFavourites()));
        const token = await loadToken();
        if (token) {
          try {
            const response = await fetch('https://dummyjson.com/auth/me', { headers: { Authorization: `Bearer ${token}` } });
            if (response.ok) {
              const user = await response.json() as User;
              let profile: UserProfileChanges | null = null;
              try {
                profile = await loadUserProfile(user.id);
              } catch (cause) {
                console.warn('Could not restore saved profile edits.', cause);
              }
              store.dispatch(setSession({ user: { ...user, ...(profile ?? {}) }, token }));
            }
            else await removeToken();
          } catch { /* A network error should not expose or discard the saved token. Login remains available. */ }
        }
      } catch { /* Keep the app recoverable if secure storage is unavailable. */ }
      finally { if (mounted) setReady(true); }
    })();
    return () => { mounted = false; };
  }, []);
  useEffect(() => {
    let previous = store.getState().favourites.codes.join('|');
    return store.subscribe(() => {
      const codes = store.getState().favourites.codes;
      const current = codes.join('|');
      if (current !== previous) { previous = current; void saveFavourites(codes).catch(() => undefined); }
    });
  }, []);
  if (!ready) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}><ActivityIndicator size="large" color={colors.blue} /></View>;
  return <SafeAreaProvider><StatusBar style="light" backgroundColor={colors.background} /><AppNavigator /></SafeAreaProvider>;
}
export default function App() { return <Provider store={store}><Bootstrap /></Provider>; }
