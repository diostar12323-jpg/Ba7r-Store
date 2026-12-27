import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  FIELD_LIMITS,
  type EmailStatus,
  type FavoriteDoc,
  type Listing,
  type ListingCategory,
  type ListingStatus,
  type Order,
  type OrderStatus,
} from '../types';
import { SAMPLE_LISTINGS_TEMPLATE, sanitizeImageUrl } from './constants';
import { db, handleFirestoreError, OperationType } from './firebase';

function sortByCreatedDesc<T extends { createdAt?: { toMillis?: () => number } }>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const aMs = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
    const bMs = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
    return bMs - aMs;
  });
}

function clampString(value: string, max: number): string {
  return value.trim().slice(0, max);
}

function normalizeDisplayName(user: User): string {
  const raw = user.displayName || user.email?.split('@')[0] || 'مستخدم BA7R';
  return clampString(raw, FIELD_LIMITS.displayName.max) || 'مستخدم BA7R';
}

export async function ensureUserProfile(user: User): Promise<void> {
  if (!user.emailVerified) {
    return;
  }

  const userPath = `users/${user.uid}`;
  const privatePath = `users/${user.uid}/private/info`;
  const userRef = doc(db, 'users', user.uid);
  const privateRef = doc(db, 'users', user.uid, 'private', 'info');

  try {
    const existing = await getDoc(userRef);
    const displayName = normalizeDisplayName(user);
    const photoURL = sanitizeImageUrl(user.photoURL);

    if (!existing.exists()) {
      const profilePayload: Record<string, unknown> = {
        uid: user.uid,
        displayName,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (photoURL) {
        profilePayload.photoURL = photoURL;
      }
      await setDoc(userRef, profilePayload);
    }

    if (user.email && user.email.length >= 3 && user.email.length <= 160) {
      const privateSnap = await getDoc(privateRef);
      if (!privateSnap.exists() || privateSnap.data()?.email !== user.email) {
        await setDoc(privateRef, {
          uid: user.uid,
          email: user.email,
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${userPath} | ${privatePath}`);
  }
}

export async function fetchActiveListings(): Promise<Listing[]> {
  const path = 'listings';
  try {
    const q = query(collection(db, path), where('status', '==', 'active'), limit(50));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<Listing, 'id'>),
    }));
    return sortByCreatedDesc(items);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchSellerListings(sellerId: string): Promise<Listing[]> {
  const path = 'listings';
  try {
    const q = query(collection(db, path), where('sellerId', '==', sellerId), limit(50));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<Listing, 'id'>),
    }));
    return sortByCreatedDesc(items);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export interface CreateListingInput {
  title: string;
  category: ListingCategory;
  priceUsd: number;
  creationYear: number;
  nitroMonths: number;
  badgesSummary: string;
  emailStatus: EmailStatus;
  description: string;
}

export async function createListing(user: User, input: CreateListingInput): Promise<string> {
  const listingRef = doc(collection(db, 'listings'));
  const path = `listings/${listingRef.id}`;
  const sellerPhotoURL = sanitizeImageUrl(user.photoURL);

  const payload: Record<string, unknown> = {
    sellerId: user.uid,
    sellerName: normalizeDisplayName(user),
    title: clampString(input.title, FIELD_LIMITS.title.max),
    category: input.category,
    priceUsd: Math.min(FIELD_LIMITS.priceUsd.max, Math.max(FIELD_LIMITS.priceUsd.min, Math.round(input.priceUsd))),
    creationYear: Math.min(
      FIELD_LIMITS.creationYear.max,
      Math.max(FIELD_LIMITS.creationYear.min, Math.round(input.creationYear))
    ),
    nitroMonths: Math.min(
      FIELD_LIMITS.nitroMonths.max,
      Math.max(FIELD_LIMITS.nitroMonths.min, Math.round(input.nitroMonths))
    ),
    badgesSummary: clampString(input.badgesSummary, FIELD_LIMITS.badgesSummary.max),
    emailStatus: input.emailStatus,
    description: clampString(input.description, FIELD_LIMITS.description.max),
    status: 'active',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (sellerPhotoURL) {
    payload.sellerPhotoURL = sellerPhotoURL;
  }

  try {
    await setDoc(listingRef, payload);
    return listingRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateListingDetails(
  listingId: string,
  user: User,
  input: CreateListingInput
): Promise<void> {
  const path = `listings/${listingId}`;
  const listingRef = doc(db, 'listings', listingId);
  const sellerPhotoURL = sanitizeImageUrl(user.photoURL);

  const payload: Record<string, unknown> = {
    sellerName: normalizeDisplayName(user),
    title: clampString(input.title, FIELD_LIMITS.title.max),
    category: input.category,
    priceUsd: Math.min(FIELD_LIMITS.priceUsd.max, Math.max(FIELD_LIMITS.priceUsd.min, Math.round(input.priceUsd))),
    creationYear: Math.min(
      FIELD_LIMITS.creationYear.max,
      Math.max(FIELD_LIMITS.creationYear.min, Math.round(input.creationYear))
    ),
    nitroMonths: Math.min(
      FIELD_LIMITS.nitroMonths.max,
      Math.max(FIELD_LIMITS.nitroMonths.min, Math.round(input.nitroMonths))
    ),
    badgesSummary: clampString(input.badgesSummary, FIELD_LIMITS.badgesSummary.max),
    emailStatus: input.emailStatus,
    description: clampString(input.description, FIELD_LIMITS.description.max),
    updatedAt: serverTimestamp(),
  };

  if (sellerPhotoURL) {
    payload.sellerPhotoURL = sellerPhotoURL;
  }

  try {
    await updateDoc(listingRef, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateListingStatus(listingId: string, status: ListingStatus): Promise<void> {
  const path = `listings/${listingId}`;
  try {
    await updateDoc(doc(db, 'listings', listingId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteListing(listingId: string): Promise<void> {
  const path = `listings/${listingId}`;
  try {
    await deleteDoc(doc(db, 'listings', listingId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedSampleListings(user: User): Promise<void> {
  const path = 'listings';
  const batch = writeBatch(db);
  const sellerPhotoURL = sanitizeImageUrl(user.photoURL);
  const sellerName = normalizeDisplayName(user);

  for (const item of SAMPLE_LISTINGS_TEMPLATE) {
    const ref = doc(collection(db, 'listings'));
    const payload: Record<string, unknown> = {
      sellerId: user.uid,
      sellerName,
      title: item.title,
      category: item.category,
      priceUsd: item.priceUsd,
      creationYear: item.creationYear,
      nitroMonths: item.nitroMonths,
      badgesSummary: item.badgesSummary,
      emailStatus: item.emailStatus,
      description: item.description,
      status: 'active',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (sellerPhotoURL) {
      payload.sellerPhotoURL = sellerPhotoURL;
    }
    batch.set(ref, payload);
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function createOrder(
  user: User,
  listing: Listing,
  buyerDiscord: string,
  note: string
): Promise<string> {
  const orderRef = doc(collection(db, 'orders'));
  const path = `orders/${orderRef.id}`;

  const payload = {
    listingId: listing.id,
    listingTitle: clampString(listing.title, FIELD_LIMITS.title.max),
    listingPriceUsd: listing.priceUsd,
    sellerId: listing.sellerId,
    sellerName: clampString(listing.sellerName, FIELD_LIMITS.displayName.max),
    buyerId: user.uid,
    buyerName: normalizeDisplayName(user),
    buyerDiscord: clampString(buyerDiscord, FIELD_LIMITS.discordHandle.max),
    note: clampString(note, FIELD_LIMITS.note.max),
    status: 'pending' as OrderStatus,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(orderRef, payload);
    return orderRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchBuyerOrders(buyerId: string): Promise<Order[]> {
  const path = 'orders';
  try {
    const q = query(collection(db, path), where('buyerId', '==', buyerId), limit(50));
    const snap = await getDocs(q);
    return sortByCreatedDesc(
      snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Order, 'id'>) }))
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchSellerOrders(sellerId: string): Promise<Order[]> {
  const path = 'orders';
  try {
    const q = query(collection(db, path), where('sellerId', '==', sellerId), limit(50));
    const snap = await getDocs(q);
    return sortByCreatedDesc(
      snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Order, 'id'>) }))
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchFavorites(userId: string): Promise<string[]> {
  const path = `users/${userId}/favorites`;
  try {
    const q = query(collection(db, path), where('userId', '==', userId), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => (d.data() as FavoriteDoc).listingId);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function setFavorite(userId: string, listingId: string, saved: boolean): Promise<void> {
  const path = `users/${userId}/favorites/${listingId}`;
  const favRef = doc(db, 'users', userId, 'favorites', listingId);
  try {
    if (saved) {
      await setDoc(favRef, {
        userId,
        listingId,
        createdAt: serverTimestamp(),
      });
    } else {
      await deleteDoc(favRef);
    }
  } catch (error) {
    handleFirestoreError(error, saved ? OperationType.CREATE : OperationType.DELETE, path);
  }
}
