import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '@/store/auth';

export default function ProfileScreen() {
  const user = useAuth((s) => s.user);
  const logout = useAuth((s) => s.logout);

  if (!user) return null;

  return (
    <View style={s.c}>
      <Text style={s.name}>{user.displayName}</Text>
      <Text style={s.email}>{user.email}</Text>
      <View style={s.card}>
        <Text style={s.label}>Membership</Text>
        <Text style={s.value}>{user.membership.toUpperCase()}</Text>
        {user.membershipExpiresAt && (
          <Text style={s.sub}>Renews {user.membershipExpiresAt}</Text>
        )}
      </View>
      <Pressable
        onPress={async () => {
          await logout();
          router.replace('/login');
        }}
        style={s.button}
      >
        <Text style={s.buttonText}>Sign out</Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  c: { flex: 1, padding: 20 },
  name: { color: '#fff', fontSize: 24, fontWeight: '800' },
  email: { color: '#94A3B8', marginTop: 4 },
  card: { backgroundColor: '#1E293B', padding: 16, borderRadius: 12, marginTop: 20 },
  label: { color: '#94A3B8', fontSize: 12 },
  value: { color: '#6366F1', fontSize: 22, fontWeight: '800', marginTop: 4 },
  sub: { color: '#CBD5E1', marginTop: 4 },
  button: { backgroundColor: '#DC2626', padding: 14, borderRadius: 10, alignItems: 'center', marginTop: 20 },
  buttonText: { color: '#fff', fontWeight: '700' },
});
