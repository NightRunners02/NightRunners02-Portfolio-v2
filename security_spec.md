# Security Specification — NightRunners02 Portfolio (`contactMessages`, `siteContent`, `siteRatings`)

## Phase 1: Collections & Access Summary
1. **`/contactMessages/{messageId}`**
   - **Create**: Public visitors strictly when passing `isValidId(messageId)`, `isValidContactMessage(incoming())`, initial `status == 'new'`, and server timestamps (`createdAt == request.time`, `updatedAt == request.time`).
   - **Get / List**: Verified admin only (`isAdmin()`). PII strictly isolated.
   - **Update**: Verified admin only, wrapped in `isValidContactMessage(incoming())`, allowing only `status` and `updatedAt`.
   - **Delete**: Verified admin only and `isValidId(messageId)`.

2. **`/siteContent/{docId}`**
   - **Get**: Public single-document read strictly for `docId == 'main'`.
   - **List**: Denied (`allow list: if false`).
   - **Create / Update / Delete**: Verified admin only (`isAdmin()`), strictly `docId == 'main'`, schema + safe URL validation + `updatedAt == request.time` + `updatedBy == request.auth.uid`.

3. **`/siteRatings/{ratingId}`**
   - **Get**: Public single-document read (contains NO PII: display name, rating 1–5, comment, admin reply).
   - **List**: Public bounded read strictly enforcing `request.query.limit != null && request.query.limit <= 100`.
   - **Create**: Public visitors (no login required) strictly when passing `isValidId(ratingId)`, `isValidSiteRating(incoming())`, `incoming().adminReply == ''`, `incoming().adminReplyAt == null`, and server timestamps `createdAt == request.time && updatedAt == request.time`.
   - **Update**: Verified admin only (`isAdmin()`), wrapped in `isValidSiteRating(incoming())`, allowing ONLY `adminReply`, `adminReplyAt`, and `updatedAt` via `affectedKeys().hasOnly(['adminReply', 'adminReplyAt', 'updatedAt'])`. `name`, `rating`, `comment`, and `createdAt` are immutable.
   - **Delete**: Verified admin only and `isValidId(ratingId)`.

## Phase 2: "Dirty Dozen" Attack Payloads (All MUST be Denied)
1. Shadow field injection on `contactMessages` create (`isAdmin: true`).
2. Pre-triaged status on `contactMessages` create (`status: 'replied'`).
3. Forged timestamp on `contactMessages` or `siteRatings` create (`createdAt != request.time`).
4. Oversized `contactMessages.message` (> 3000 chars) or `siteRatings.comment` (> 1000 chars).
5. ID poisoning (`../admin` or length > 128).
6. Invalid email format on `contactMessages`.
7. PII snooping (unauthenticated or non-admin `get`/`list` on `contactMessages`).
8. Email spoofing (`email: "funxyle@gmail.com"`, `email_verified: false`).
9. Unauthorized CMS write on `siteContent/main` or wrong doc ID / `list`.
10. XSS URL (`javascript:alert(1)`) or shadow key injection on `siteContent/main`.
11. **Forged Admin Reply on Rating Create**: Public user submitting `siteRatings` with non-empty `adminReply` or non-null `adminReplyAt`.
12. **Out-of-Range Rating / Tampering / Unbounded List**: Submitting `rating: 6` or `rating: 0` or `rating: 4.5`, non-admin updating `adminReply`, admin mutating immutable `rating`/`name`/`comment`, or unbounded `siteRatings` list query without `limit <= 100`.
