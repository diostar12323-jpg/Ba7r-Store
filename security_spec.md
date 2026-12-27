# BA7R Firestore Security Specification

## 1. Data Invariants
1. **Public/Private Profile Separation**: Emails live solely inside `/users/{userId}/private/{docId}` readable/writable only by `userId`. `/users/{userId}` holds only public non-PII profile fields.
2. **Listing Ownership & Visibility**: Only verified signed-in users can create listings, and `sellerId` must match `request.auth.uid`. Non-owners can list/get ONLY `active` listings. Owners can also read/edit/delete their own `paused` or `sold` listings.
3. **Order Integrity**: Orders can only be created for an existing `active` listing where `buyerId == request.auth.uid`, `sellerId == listing.sellerId`, `buyerId != sellerId`, and `listingPriceUsd == listing.priceUsd`.
4. **Order Privacy & Terminal State Lock**: Only `buyerId` or `sellerId` can read an order. Only `sellerId` can transition `pending -> accepted` or `pending -> cancelled`. Either party can transition `accepted -> completed` or `pending -> cancelled` (buyer cancel). Once `status` is `completed` or `cancelled`, zero updates are allowed.
5. **Favorites Ownership**: Only the owning user (`request.auth.uid == userId`) can list, read, create, or delete favorites referencing an existing listing.
6. **Temporal Integrity**: Every `create` enforces `createdAt == request.time && updatedAt == request.time`. Every `update` preserves `createdAt` and enforces `updatedAt == request.time`.

## 2. Dirty Dozen Adversarial Payloads
1. **Identity Spoofing on Listing**: Create `/listings/abc` with `sellerId: "victim_uid"`. Expected: `PERMISSION_DENIED`.
2. **Unverified Email Write**: Create `/listings/abc` with `email_verified: false`. Expected: `PERMISSION_DENIED`.
3. **Shadow Field Injection on Listing**: Create `/listings/abc` adding `isVerified: true`. Expected: `PERMISSION_DENIED`.
4. **Price Tampering on Order**: Create `/orders/ord1` with `listingPriceUsd: 1` when listing costs `250`. Expected: `PERMISSION_DENIED`.
5. **Self-Purchase Order**: Create `/orders/ord2` where `buyerId == sellerId`. Expected: `PERMISSION_DENIED`.
6. **PII Leak Attempt**: Read `/users/otherUser/private/info` as another user. Expected: `PERMISSION_DENIED`.
7. **Unauthorized Listing Scrape**: List `/listings` without `status == 'active'` returning a `paused` listing belonging to another seller. Expected: `PERMISSION_DENIED`.
8. **Order Hijack Read**: Read `/orders/ord1` as a third-party signed-in user neither buyer nor seller. Expected: `PERMISSION_DENIED`.
9. **State Shortcutting on Order**: Buyer updates `/orders/ord1` from `pending` straight to `completed`. Expected: `PERMISSION_DENIED`.
10. **Terminal State Mutation**: Seller updates `/orders/ord1` from `completed` back to `accepted`. Expected: `PERMISSION_DENIED`.
11. **ID Poisoning**: Create `/listings/<200-char-invalid-id!>` with disallowed characters. Expected: `PERMISSION_DENIED`.
12. **Client Timestamp Forgery**: Create `/listings/abc` with `createdAt` set to a past date instead of `request.time`. Expected: `PERMISSION_DENIED`.
