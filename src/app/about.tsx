import Constants from 'expo-constants';
import { ScrollView, View } from 'react-native';

import { Mascot } from '@/components/mascot';
import { Panel } from '@/components/panel';
import { Text } from '@/components/text';

const STACK = [
  ['React Native', 'Kerangka aplikasi'],
  ['Expo', 'Navigasi, notifikasi, kunci aplikasi'],
  ['TypeScript', 'Bahasa pemrograman'],
  ['SQLite', 'Database di dalam HP'],
  ['Drizzle ORM', 'Membaca dan menulis database'],
  ['React Hook Form, Zod', 'Form dan pemeriksaan isinya'],
  ['NativeWind', 'Gaya tampilan'],
  ['Reanimated, SVG', 'Animasi dan gambar'],
];

/** Screen "Tentang": who made the app and what it is built with. */
export default function AboutScreen() {
  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
      <Panel className="items-center gap-1 py-6">
        <Mascot size={130} />
        <Text className="pt-2 text-3xl font-heavy text-ink">Dompehku</Text>
        <Text className="text-muted">Versi {Constants.expoConfig?.version}</Text>
      </Panel>
      <Panel className="gap-1">
        <Text className="text-muted">Dibuat oleh</Text>
        <Text className="text-xl font-heavy text-ink">Dimas Kartiko Aji</Text>
      </Panel>
      <Panel className="gap-1">
        <Text className="font-heavy text-ink">Data kamu</Text>
        <Text className="text-base text-muted">
          Semua catatan hanya disimpan di HP ini. Tidak ada akun dan tidak ada server.
        </Text>
      </Panel>
      <Panel className="gap-3">
        <Text className="font-heavy text-ink">Dibuat dengan</Text>
        {STACK.map(([name, purpose]) => (
          <View key={name} className="border-t border-line pt-3">
            <Text className="font-strong text-ink">{name}</Text>
            <Text className="text-sm text-muted">{purpose}</Text>
          </View>
        ))}
      </Panel>
    </ScrollView>
  );
}
