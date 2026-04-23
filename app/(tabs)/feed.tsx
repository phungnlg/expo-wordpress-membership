import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { hasAccess, searchPosts } from '@/api/wp';
import { useAuth } from '@/store/auth';
import type { Post } from '@/types';

export default function FeedScreen() {
  const user = useAuth((s) => s.user);
  const [posts, setPosts] = useState<Post[]>([]);

  useEffect(() => {
    searchPosts('').then(setPosts).catch(() => setPosts([]));
  }, []);

  return (
    <FlatList
      data={posts}
      keyExtractor={(p) => String(p.id)}
      contentContainerStyle={{ padding: 16, gap: 12 }}
      renderItem={({ item }) => {
        const locked = item.premium && !hasAccess(user, 'premium');
        return (
          <View style={s.card}>
            <View style={s.row}>
              <Text style={s.title}>{item.title}</Text>
              {item.premium && <Text style={s.badge}>Pro</Text>}
            </View>
            <Text style={s.excerpt}>
              {locked ? 'Upgrade to read - premium content.' : item.excerpt}
            </Text>
          </View>
        );
      }}
      ListEmptyComponent={
        <Text style={{ color: '#64748B', textAlign: 'center', marginTop: 40 }}>
          No posts loaded - wire WP REST endpoint in app.json.
        </Text>
      }
    />
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: '#1E293B', padding: 14, borderRadius: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { color: '#fff', fontSize: 16, fontWeight: '700', flex: 1 },
  excerpt: { color: '#CBD5E1', marginTop: 6 },
  badge: { color: '#F59E0B', fontWeight: '800', marginLeft: 8 },
});
