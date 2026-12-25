import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { AppState } from 'react-native';

import { addDueRecurring } from '@/db/queries';
import { today } from '@/lib/format';

/**
 * Loads a screen's data each time the screen shows, and each time the app comes back to the front.
 * Repeating transactions that are due get recorded first, so the screen always includes them.
 *
 * Wrap `load` in useCallback and list what it depends on. It runs again when one of those changes:
 *
 *   useRefresh(useCallback(() => setItems(listTransactions(month)), [month]));
 */
export function useRefresh(load: () => void) {
  useFocusEffect(
    useCallback(() => {
      const refresh = () => {
        addDueRecurring(today());
        load();
      };
      refresh();
      // The app can stay open for days, so coming back to it also counts.
      const subscription = AppState.addEventListener('change', (state) => {
        if (state === 'active') refresh();
      });
      return () => subscription.remove();
    }, [load]),
  );
}
