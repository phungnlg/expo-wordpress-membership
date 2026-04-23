export type MembershipLevel = 'free' | 'basic' | 'premium';

export type User = {
  id: number;
  email: string;
  displayName: string;
  membership: MembershipLevel;
  membershipExpiresAt?: string;
};

export type Post = {
  id: number;
  title: string;
  excerpt: string;
  content: string;
  date: string;
  premium: boolean;
};

export type Event = {
  id: number;
  title: string;
  date: string;
  lat: number;
  lng: number;
  city: string;
};
