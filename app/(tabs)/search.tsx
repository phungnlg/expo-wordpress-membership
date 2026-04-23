import { useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { searchPosts } from '@/api/wp';
import type { Post } from '@/types';

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const [posts, setPosts] = useState<Post[]>([]);
  const [filter, setFilter] = useState<'all' | 'free' | 'premium'>('all');

  async function run() {
    const results = await searchPosts(query).catch(() => []);
    setPosts(results);
  }

  const filtered = posts.filter((p) => {
    if (filter === 'free') return !p.premium;
    if (filter === 'premium') return p.premium;
    return true;
  });

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <TextInput
        placeholder="Search posts"
        placeholderTextColor="#64748B"
        value={query}
        onChangeText={setQuery}
        onSubmitEditing={run}
        returnKeyType="search"
        style={s.input}
      />
      <View style={s.chips}>
        {(['all', 'free', 'premium'] as const).map((k) => (
          <Text
            key={k}
            onPress={() => setFilter(k)}
            style={[s.chip, filter === k && s.chipActive]}
          >
            {k}
          </Text>
        ))}
      </View>
      <FlatList
        data={filtered}
        keyExtractor={(p) => String(p.id)}
        contentContainerStyle={{ gap: 10, paddingBottom: 40 }}
        renderItem={({ item }) => (
          <View style={s.card}>
            <Text style={s.title}>{item.title}</Text>
            <Text style={s.excerpt}>{item.excerpt}</Text>
          </View>
        )}
      />
    </View>
  );
}

const s = StyleSheet.create({
  input: { backgroundColor: '#1E293B', color: '#fff', padding: 12, borderRadius: 10, marginBottom: 12 },
  chips: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  chip: { backgroundColor: '#1E293B', color: '#CBD5E1', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16 },
  chipActive: { backgroundColor: '#6366F1', color: '#fff' },
  card: { backgroundColor: '#1E293B', padding: 12, borderRadius: 10 },
  title: { color: '#fff', fontWeight: '700' },
  excerpt: { color: '#CBD5E1', marginTop: 4 },
});
