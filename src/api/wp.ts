import Constants from 'expo-constants';
import * as SecureStore from 'expo-secure-store';
import type { Event, MembershipLevel, Post, User } from '@/types';

const BASE = (Constants.expoConfig?.extra?.wpBaseUrl as string) ?? 'https://example.com';
const TOKEN_KEY = 'wp_jwt_token';

export class WpApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function authedFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const token = await SecureStore.getItemAsync(TOKEN_KEY);
  const headers = new Headers(init.headers);
  headers.set('Accept', 'application/json');
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) headers.set('Authorization', `Bearer ${token}`);
  const res = await fetch(`${BASE}${path}`, { ...init, headers });
  if (res.status === 401) {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  }
  return res;
}

/**
 * JWT login against a WP REST endpoint exposed by
 * `jwt-authentication-for-wp-rest-api` or similar. Returns token + user.
 */
export async function login(username: string, password: string): Promise<User> {
  const res = await authedFetch('/wp-json/jwt-auth/v1/token', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) throw new WpApiError(res.status, 'Invalid credentials');
  const data = (await res.json()) as {
    token: string;
    user_email: string;
    user_display_name: string;
    user_id?: number;
  };
  await SecureStore.setItemAsync(TOKEN_KEY, data.token);
  return fetchCurrentUser();
}

export async function logout(): Promise<void> {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}

/**
 * Combines /wp/v2/users/me with a membership plugin endpoint (e.g.
 * Paid Memberships Pro, MemberPress, Restrict Content Pro). Plugins vary -
 * this assumes an /wp-json/mobile/v1/me endpoint that returns
 * { membership_level, expires_at }.
 */
export async function fetchCurrentUser(): Promise<User> {
  const [meRes, memRes] = await Promise.all([
    authedFetch('/wp-json/wp/v2/users/me'),
    authedFetch('/wp-json/mobile/v1/me'),
  ]);
  if (!meRes.ok) throw new WpApiError(meRes.status, 'Failed to load user');

  const me = (await meRes.json()) as { id: number; email: string; name: string };
  let membership: MembershipLevel = 'free';
  let expires: string | undefined;
  if (memRes.ok) {
    const m = (await memRes.json()) as { membership_level?: MembershipLevel; expires_at?: string };
    if (m.membership_level) membership = m.membership_level;
    expires = m.expires_at;
  }
  return { id: me.id, email: me.email, displayName: me.name, membership, membershipExpiresAt: expires };
}

export async function searchPosts(query: string, page = 1): Promise<Post[]> {
  const params = new URLSearchParams({ search: query, per_page: '20', page: String(page) });
  const res = await authedFetch(`/wp-json/wp/v2/posts?${params}`);
  if (!res.ok) throw new WpApiError(res.status, 'Search failed');
  const data = (await res.json()) as Array<{
    id: number;
    title: { rendered: string };
    excerpt: { rendered: string };
    content: { rendered: string };
    date: string;
    meta?: { premium?: boolean };
  }>;
  return data.map((p) => ({
    id: p.id,
    title: stripHtml(p.title.rendered),
    excerpt: stripHtml(p.excerpt.rendered),
    content: p.content.rendered,
    date: p.date,
    premium: Boolean(p.meta?.premium),
  }));
}

export async function fetchEvents(): Promise<Event[]> {
  const res = await authedFetch('/wp-json/mobile/v1/events');
  if (!res.ok) throw new WpApiError(res.status, 'Failed to load events');
  return (await res.json()) as Event[];
}

function stripHtml(s: string): string {
  return s.replace(/<[^>]+>/g, '').trim();
}

export function hasAccess(user: User | null, requiredLevel: MembershipLevel): boolean {
  if (!user) return requiredLevel === 'free';
  const rank: Record<MembershipLevel, number> = { free: 0, basic: 1, premium: 2 };
  return rank[user.membership] >= rank[requiredLevel];
}
