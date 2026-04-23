# expo-wordpress-membership

React Native + Expo POC connecting to a WordPress backend via REST API with JWT auth and membership-based content gating. Target: iOS + Android.

## Features

- **JWT login** against `wp-json/jwt-auth/v1/token` - token stored in `expo-secure-store`, auto-attached as `Authorization: Bearer`
- **Session restore** on app launch via `SecureStore` + `/wp/v2/users/me`
- **Membership gating** - `hasAccess(user, 'premium')` ranks free/basic/premium. Posts marked `meta.premium` are locked for non-Pro users in the feed
- **Search** - hits `/wp/v2/posts?search=...` with client-side `all | free | premium` filter
- **Events map** - `react-native-maps` renders markers from `/wp-json/mobile/v1/events`
- **Zustand store** for auth, strict TypeScript throughout, Expo Router for navigation

## Membership plugin assumption

The POC expects a small custom endpoint at `/wp-json/mobile/v1/me` returning `{ membership_level, expires_at }`. This normalizes over Paid Memberships Pro, MemberPress, Restrict Content Pro - add a tiny WP plugin that reads the active plugin's state and echoes this shape.

## Run

```
npm install
npx expo start
```

Set `wpBaseUrl` in `app.json` -> `extra` before testing.
