/**
 * CoffeeVerse Firestore Security Rules Verification Spec (Dirty Dozen)
 * Run with @firebase/rules-unit-testing against the local Firestore emulator:
 *   firebase emulators:exec --only firestore "npx tsx firestore.rules.test.ts"
 */
export const DIRTY_DOZEN_TESTS = [
  {
    id: 1,
    name: "Self-Admin Escalation on /users/{uid}",
    expected: "PERMISSION_DENIED",
    payload: { uid: "u1", name: "Eve", email: "eve@example.com", role: "admin", status: "Active" },
  },
  {
    id: 2,
    name: "Shadow Field Injection on /orders/{id}",
    expected: "PERMISSION_DENIED",
    payload: { userId: "u1", orderNumber: "CV-1", status: "Pending", totalAmount: 50000, isPaid: true },
  },
  {
    id: 3,
    name: "Owner Spoofing on /orders/{id}",
    expected: "PERMISSION_DENIED",
    payload: { userId: "victim-uid", orderNumber: "CV-2", status: "Pending", totalAmount: 50000 },
  },
  {
    id: 4,
    name: "Unverified Admin Email Spoof",
    expected: "PERMISSION_DENIED",
    auth: { email: "funxyle@gmail.com", email_verified: false },
  },
  {
    id: 5,
    name: "Blanket User List Scraping",
    expected: "PERMISSION_DENIED",
    operation: "LIST /users as non-admin",
  },
  {
    id: 6,
    name: "Cross-User Order Read",
    expected: "PERMISSION_DENIED",
    operation: "GET /orders/userA_order as userB",
  },
  {
    id: 7,
    name: "Draft Blog Post Exposure",
    expected: "PERMISSION_DENIED",
    operation: "GET /blogPosts/draft-1 as public user",
  },
  {
    id: 8,
    name: "ID Poisoning on /products/{id}",
    expected: "PERMISSION_DENIED",
    operation: "PUT /products/" + "a ".repeat(80),
  },
  {
    id: 9,
    name: "Terminal State Tampering on Completed Order",
    expected: "PERMISSION_DENIED",
    operation: "UPDATE /orders/completed-1 status -> Pending as owner",
  },
  {
    id: 10,
    name: "Forged Timestamp on /reviews/{id}",
    expected: "PERMISSION_DENIED",
    payload: { productId: "c1", userId: "u1", userName: "Eve", rating: 5, comment: "Nice", createdAt: "2020-01-01T00:00:00Z" },
  },
  {
    id: 11,
    name: "Unbounded Array on /products/{id}",
    expected: "PERMISSION_DENIED",
    payload: { tasteNotesCount: 500 },
  },
  {
    id: 12,
    name: "Audit Log Deletion",
    expected: "PERMISSION_DENIED",
    operation: "DELETE /cmsAuditLogs/log-1 as admin",
  },
];
