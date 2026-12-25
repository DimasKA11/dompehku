import { Tabs } from 'expo-router';

import { TabBar } from '@/components/tab-bar';
import { TabIcon } from '@/components/tab-icon';
import colors from '@/lib/colors';
import { headerOptions } from '@/lib/header';

/**
 * The four tabs at the bottom, in this order. `name` is the file name in this folder.
 * To add a tab: create the file, then add a Tabs.Screen here with a title and an icon.
 */
export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ ...headerOptions, sceneStyle: { backgroundColor: colors.cream } }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Beranda',
          headerTitle: 'Dompehku',
          tabBarIcon: ({ color }) => <TabIcon name="home" color={color} />,
        }}
      />
      <Tabs.Screen
        name="history"
        options={{ title: 'Histori', tabBarIcon: ({ color }) => <TabIcon name="history" color={color} /> }}
      />
      <Tabs.Screen
        name="stats"
        options={{ title: 'Grafik', tabBarIcon: ({ color }) => <TabIcon name="chart" color={color} /> }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Pengaturan',
          tabBarIcon: ({ color }) => <TabIcon name="settings" color={color} />,
        }}
      />
    </Tabs>
  );
}
