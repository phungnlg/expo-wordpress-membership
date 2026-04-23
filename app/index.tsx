import { Redirect } from 'expo-router';
import { useAuth } from '@/store/auth';

export default function Index() {
  const user = useAuth((s) => s.user);
  return <Redirect href={user ? '/(tabs)/feed' : '/login'} />;
}
