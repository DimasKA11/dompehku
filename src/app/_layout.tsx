import '@/global.css';

import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { Nunito_600SemiBold } from '@expo-google-fonts/nunito/600SemiBold';
import { Nunito_700Bold } from '@expo-google-fonts/nunito/700Bold';
import { Nunito_800ExtraBold } from '@expo-google-fonts/nunito/800ExtraBold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';

import { AppLock } from '@/components/app-lock';
import { Intro } from '@/components/intro';
import { Text } from '@/components/text';
import { db } from '@/db/client';
import colors from '@/lib/colors';
import { headerOptions } from '@/lib/header';
import migrations from '../../drizzle/migrations';

/**
 * The first thing that runs. In order: update the database, load the fonts, play the intro,
 * ask for the app lock, then show the screens.
 *
 * Screens listed here cover the whole window, without the tab bar. The tabs are in (tabs)/_layout.tsx.
 */
export default function RootLayout() {
  const { success, error } = useMigrations(db, migrations);
  const [fontsLoaded, fontError] = useFonts({ Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold });
  const [introDone, setIntroDone] = useState(false);
  const endIntro = useCallback(() => setIntroDone(true), []);
  // Without the font the app still works, so a font error does not block it.
  const ready = success && (fontsLoaded || fontError !== null);

  // Expo Router only hides the splash once a screen shows, which is after the intro and never on an error.
  useEffect(() => {
    if (ready || error) SplashScreen.hide();
  }, [ready, error]);

  if (error) {
    return (
      <View className="flex-1 items-center justify-center bg-white p-6">
        <Text className="text-center text-base text-clay">Database gagal dibuka: {error.message}</Text>
      </View>
    );
  }
  if (!ready) return null;

  return (
    <View className="flex-1 bg-cream">
      <StatusBar style="dark" />
      {/* Waits for the intro, or the fingerprint prompt would cover it. */}
      {introDone && (
        <AppLock>
          <Stack screenOptions={{ ...headerOptions, contentStyle: { backgroundColor: colors.cream } }}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="transaction" options={{ title: 'Transaksi' }} />
            <Stack.Screen name="budget" options={{ title: 'Anggaran bulanan' }} />
            <Stack.Screen name="recurring" options={{ title: 'Transaksi berulang' }} />
            <Stack.Screen name="categories" options={{ title: 'Kategori' }} />
            <Stack.Screen name="category" options={{ title: 'Ubah kategori' }} />
            <Stack.Screen name="about" options={{ title: 'Tentang' }} />
          </Stack>
        </AppLock>
      )}
      {!introDone && <Intro onDone={endIntro} />}
    </View>
  );
}
