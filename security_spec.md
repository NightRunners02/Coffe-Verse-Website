# CoffeeVerse Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Identity Integrity**: Every user-owned document (`users/{userId}`, `orders/{orderId}`, `reviews/{reviewId}`, `users/{userId}/ai_chats/{messageId}`) must bind ownership to `request.auth.uid` on creation and keep owner fields immutable on update.
2. **RBAC / Admin Isolation**: Self-assignment of `role: 'admin'`, `tier`, or `rewardPoints` during user profile creation or update is prohibited for non-admins. Only verified bootstrap admin (`funxyle@gmail.com` with `email_verified == true`) or members of `/admins/{uid}` satisfy `isAdmin()`.
3. **PII Protection**: `users/{userId}` and `newsletterSubscribers/{subId}` cannot be read or listed by non-owners/non-admins.
4. **Public CMS Visibility**: Non-admin reads/lists of `faqs`, `stores`, `stories`, and `blogPosts` are restricted to `resource.data.status == 'Published'`.
5. **Terminal State Locking**: Once an `Order` reaches `Completed` or `Cancelled`, non-admins cannot mutate it.
6. **Temporal Integrity**: `createdAt` and `updatedAt` fields must equal `request.time`.
7. **Strict Validation**: All writes validate required keys (`hasAll`), allowed keys (`hasOnly`), string length bounds, numeric ranges, array size caps (`<= 12`), and regex-hardened document IDs.

## 2. The "Dirty Dozen" Attack Payloads
1. **Self-Admin Escalation**: `POST /users/{uid}` with `{ role: "admin" }` by a regular user -> **DENY**
2. **Shadow Field Injection**: `POST /orders/{id}` with extra field `{ isPaid: true, internalFlag: 1 }` -> **DENY**
3. **Owner Spoofing on Order**: `POST /orders/{id}` with `userId: "victim-uid"` -> **DENY**
4. **Unverified Admin Email Spoof**: Request with `email: "funxyle@gmail.com"` and `email_verified: false` -> **DENY**
5. **Blanket User List Scraping**: Non-admin `LIST /users` -> **DENY**
6. **Cross-User Order Read**: User B `GET /orders/{userA_orderId}` -> **DENY**
7. **Draft Blog Leak**: Public/User `LIST /blogPosts` without `where("status", "==", "Published")` -> **DENY**
8. **ID Poisoning**: `PUT /products/<150-char string with spaces>` -> **DENY**
9. **Terminal State Tampering**: Non-admin `UPDATE /orders/{completedOrder}` changing `status` to `"Pending"` -> **DENY**
10. **Forged Timestamp**: `POST /reviews/{id}` with `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time` -> **DENY**
11. **Unbounded Tag Array**: `POST /products/{id}` with `tasteNotes` of 500 strings -> **DENY**
12. **Audit Log Deletion**: Admin or user `DELETE /cmsAuditLogs/{id}` -> **DENY**
