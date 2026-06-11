# Security Spec

## 1. Data Invariants
- A user can only read and write their own profile document and subcollections.
- A task must belong to the user's `userId` path and `userId` field must match `request.auth.uid`.

## 2. The "Dirty Dozen" Payloads
1. Create user profile for another user (spoofing `userId`).
2. Update user profile to escalate privileges.
3. Attempt to read someone else's user profile.
4. Create task in another user's collection.
5. Setup a task with another user's ID in the `userId` field.
6. Malformed task with missing `text`.
7. Task with a 1MB string.
8. Modifying another user's task.
9. Attempting to update `createdAt` field later.
10. Blanket read over all users.
11. Querying tasks without matching `userId` filter.
12. Attempt to write array instead of object to user profile.

## 3. Test Runner (Drafted separately in code logic if needed)
