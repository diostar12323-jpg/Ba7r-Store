import type { Timestamp } from 'firebase/firestore';

export type ListingCategory = 'vintage' | 'username' | 'nitro' | 'badges';
export type EmailStatus = 'original' | 'transferable' | 'changeable';
export type ListingStatus = 'active' | 'paused' | 'sold';
export type OrderStatus = 'pending' | 'accepted' | 'completed' | 'cancelled';

export interface UserProfile {
  uid: string;
  displayName: string;
  photoURL?: string;
  discordHandle?: string;
  bio?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Listing {
  id: string;
  sellerId: string;
  sellerName: string;
  sellerPhotoURL?: string;
  title: string;
  category: ListingCategory;
  priceUsd: number;
  creationYear: number;
  nitroMonths: number;
  badgesSummary: string;
  emailStatus: EmailStatus;
  description: string;
  status: ListingStatus;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface Order {
  id: string;
  listingId: string;
  listingTitle: string;
  listingPriceUsd: number;
  sellerId: string;
  sellerName: string;
  buyerId: string;
  buyerName: string;
  buyerDiscord: string;
  note: string;
  status: OrderStatus;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface FavoriteDoc {
  id: string;
  userId: string;
  listingId: string;
  createdAt?: Timestamp;
}

export type AppView = 'market' | 'sell' | 'orders' | 'saved' | 'trust';

export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;

export const FIELD_LIMITS = {
  displayName: { min: 1, max: 60 },
  discordHandle: { min: 2, max: 40 },
  bio: { max: 240 },
  title: { min: 4, max: 90 },
  badgesSummary: { min: 1, max: 120 },
  description: { min: 10, max: 1000 },
  note: { max: 500 },
  priceUsd: { min: 1, max: 50000 },
  creationYear: { min: 2015, max: 2026 },
  nitroMonths: { min: 0, max: 120 },
} as const;
