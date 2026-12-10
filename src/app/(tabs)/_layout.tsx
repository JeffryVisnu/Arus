import { Tabs, useRouter } from 'expo-router';
import React from 'react';
import { BottomNav, type NavKey } from '@/components/BottomNav';

const ROUTE_TO_KEY: Record<string, NavKey> = { index: 'home', transaksi: 'tx', laporan: 'report', pengaturan: 'settings' };
const KEY_TO_ROUTE: Record<NavKey, string> = { home: 'index', tx: 'transaksi', report: 'laporan', settings: 'pengaturan' };

export default function TabsLayout() {
  const router = useRouter();
  return (
    <Tabs
      screenOptions={{ headerShown: false, animation: 'fade' }}
      tabBar={({ state, navigateToTab }) => (
        <BottomNav
          active={ROUTE_TO_KEY[state.routes[state.index].name] ?? 'home'}
          onNavigate={(k) => {
            const route = state.routes.find((r) => r.name === KEY_TO_ROUTE[k]);
            if (route) navigateToTab(route.key);
          }}
          onAdd={() => router.push('/tx/new')}
        />
      )}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="transaksi" />
      <Tabs.Screen name="laporan" />
      <Tabs.Screen name="pengaturan" />
    </Tabs>
  );
}
