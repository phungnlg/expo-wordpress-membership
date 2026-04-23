import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { useAuth } from '@/store/auth';

export default function Layout() {
  const restore = useAuth((s) => s.restore);
  useEffect(() => {
    restore();
  }, [restore]);
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: '#0F172A' },
        headerTintColor: '#fff',
        contentStyle: { backgroundColor: '#0F172A' },
      }}
    />
  );
}
