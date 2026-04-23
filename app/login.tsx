import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useAuth } from '@/store/auth';

export default function LoginScreen() {
  const login = useAuth((s) => s.login);
  const loading = useAuth((s) => s.loading);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  async function submit() {
    try {
      await login(username.trim(), password);
      router.replace('/(tabs)/feed');
    } catch (e) {
      Alert.alert('Login failed', (e as Error).message);
    }
  }

  return (
    <View style={s.container}>
      <Text style={s.title}>Sign in</Text>
      <TextInput
        placeholder="Username or email"
        placeholderTextColor="#64748B"
        autoCapitalize="none"
        value={username}
        onChangeText={setUsername}
        style={s.input}
      />
      <TextInput
        placeholder="Password"
        placeholderTextColor="#64748B"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        style={s.input}
      />
      <Pressable onPress={submit} disabled={loading} style={s.button}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={s.buttonText}>Sign in</Text>}
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, padding: 24, justifyContent: 'center', gap: 12 },
  title: { color: '#fff', fontSize: 28, fontWeight: '800', marginBottom: 16 },
  input: { backgroundColor: '#1E293B', color: '#fff', padding: 14, borderRadius: 10 },
  button: { backgroundColor: '#6366F1', padding: 14, borderRadius: 10, alignItems: 'center', marginTop: 8 },
  buttonText: { color: '#fff', fontWeight: '700' },
});
