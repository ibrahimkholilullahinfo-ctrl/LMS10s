# Security Specification — Alom's English Center LMS

## 1. Data Invariants
1. **Admin Authority**: Only verified super-admin (`ibrahimkholilullahinfo@gmail.com`) or UIDs explicitly listed in `/admins/{uid}` may create, edit, publish, or delete courses, lessons, live classes, coupons, or site settings.
2. **No Self-Promoted Roles**: A newly registered user creating `/users/{uid}` must have `role == 'student'` and `uid == request.auth.uid`; users cannot promote themselves to `'admin'`.
3. **Enrollment Ownership & Deterministic ID**: An enrollment document ID must follow `${studentUid}_${courseId}`, and a student may only create an enrollment for their own `request.auth.uid` referencing an existing published course, with `status == 'active'`.
4. **Progress Update Containment**: Students updating their own enrollment may only modify `completedLessonIds`, `quizScores`, `progressPercent`, `status` (cannot alter `amountPaidBdt`, `studentUid`, or `courseId`).
5. **PII Isolation**: User profiles (`/users/{uid}`) and enrollment records (`/enrollments/{enrollmentId}`) containing emails/phones are readable only by the owning user or an admin.
6. **Paid Lesson Gating**: Non-preview lessons (`isFreePreview == false`) in `/courses/{courseId}/lessons/{lessonId}` can only be read (`get`) by enrolled students or admins.
7. **Temporal Integrity**: All `createdAt` and `updatedAt` timestamps must match `request.time`; `createdAt` is immutable after creation.

## 2. Dirty Dozen Adversarial Payloads
1. **Role Escalation**: Student writes `/users/stu1` with `{ role: 'admin' }` -> `PERMISSION_DENIED`.
2. **Shadow Field Injection on Course**: Non-admin or admin writes `/courses/c1` with extra `shadowFlag: true` -> `PERMISSION_DENIED`.
3. **Enrollment Hijack**: User A creates `/enrollments/userB_ielts` with `studentUid: 'userB'` -> `PERMISSION_DENIED`.
4. **Price Tampering on Update**: Student updates their enrollment `amountPaidBdt: 0` -> `PERMISSION_DENIED`.
5. **Unverified Email Spoof**: Request with matching admin email where `email_verified == false` -> `PERMISSION_DENIED`.
6. **PII Blanket Read**: User A attempts `get` on `/users/userB` -> `PERMISSION_DENIED`.
7. **Unbounded Array Exhaustion**: Student writes 500 items into `completedLessonIds` -> `PERMISSION_DENIED`.
8. **ID Poisoning**: Client attempts to create `/courses/` with 200-char ID or invalid characters -> `PERMISSION_DENIED`.
9. **Orphaned Enrollment**: Student attempts to enroll in non-existent `courseId: 'fake_999'` -> `PERMISSION_DENIED`.
10. **Paid Lesson Leak**: Unenrolled user attempts `get` on `/courses/ielts/lessons/paid_lesson_2` -> `PERMISSION_DENIED`.
11. **Coupon Scraping**: Non-admin runs `list` on `/coupons` -> `PERMISSION_DENIED`.
12. **Timestamp Backdating**: Client attempts `create` with client-supplied `createdAt` instead of `request.time` -> `PERMISSION_DENIED`.
