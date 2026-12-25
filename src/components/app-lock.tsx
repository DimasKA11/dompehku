import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Keyboard, View } from 'react-native';

import { Button } from '@/components/button';
import { Mascot } from '@/components/mascot';
import { Text } from '@/components/text';
import { isLockOn, shouldRelock, unlock } from '@/lib/app-lock';

/** Covers the app until unlocked. The screens stay mounted, so a half-filled form survives. */
export function AppLock({ children }: { children: React.ReactNode }) {
  const [locked, setLocked] = useState(isLockOn);
  const leftAt = useRef<number | null>(null);
  const asking = useRef(false);

  const ask = useCallback(() => {
    if (asking.current) return;
    asking.current = true;
    unlock()
      .then((ok) => {
        if (!ok) return;
        // Android's PIN screen counts as leaving the app, so that time must not lock it again.
        leftAt.current = null;
        setLocked(false);
      })
      .catch(() => {
        // Stays locked. The button on the lock screen tries again.
      })
      .finally(() => {
        asking.current = false;
      });
  }, []);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'background') leftAt.current ??= Date.now();
      if (state !== 'active' || leftAt.current === null) return;
      if (isLockOn() && shouldRelock(leftAt.current, Date.now())) {
        Keyboard.dismiss();
        setLocked(true);
      }
      leftAt.current = null;
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (locked) ask();
  }, [locked, ask]);

  return (
    <View className="flex-1">
      <View
        className="flex-1"
        accessibilityElementsHidden={locked}
        importantForAccessibility={locked ? 'no-hide-descendants' : 'auto'}>
        {children}
      </View>
      {locked && (
        <View
          accessibilityViewIsModal
          className="absolute inset-0 items-center justify-center gap-6 bg-cream p-8">
          <Mascot size={150} />
          <Text className="text-2xl font-heavy text-ink">Dompehku terkunci</Text>
          <Button title="Buka kunci" onPress={ask} />
        </View>
      )}
    </View>
  );
}
