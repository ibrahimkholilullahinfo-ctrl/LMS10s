import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import {
  db,
  handleFirestoreError,
  OperationType,
  SUPER_ADMIN_EMAIL,
} from './firebase';
import {
  SEED_BRANCH_MANAGERS,
  SEED_BRANCH_RECORDS,
  SEED_CERTIFICATES,
  SEED_COUPONS,
  SEED_COURSES,
  SEED_GUARDIAN_REPORTS,
  SEED_LESSONS_BY_COURSE,
  SEED_LIVE_CLASSES,
  SEED_SITE_SETTINGS,
} from '../data/seedCatalog';
import type {
  AdminUser,
  BranchManagerProfile,
  BranchRecord,
  Certificate,
  Coupon,
  Course,
  Enrollment,
  EnrollmentStatus,
  GuardianReport,
  Lesson,
  LiveClass,
  SiteSettings,
  UserProfile,
} from '../types/lms';
import { sanitizeSlug } from '../utils/lmsLogic';

// Strictly ONE Super Admin as requested
export async function checkIsAdminUser(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  return user.email === SUPER_ADMIN_EMAIL;
}

export async function checkIsBranchManager(
  user: User | null
): Promise<BranchManagerProfile | null> {
  if (!user || !user.emailVerified || !user.email) return null;
  try {
    const snap = await getDocs(
      query(collection(db, 'branch_managers'), where('email', '==', user.email))
    );
    const activeDoc = snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<BranchManagerProfile, 'id'>) }))
      .find((m) => m.active);
    return activeDoc || null;
  } catch {
    return null;
  }
}

export async function syncUserProfile(user: User): Promise<void> {
  if (!user.emailVerified || !user.email) return;
  const userRef = doc(db, 'users', user.uid);
  try {
    const existing = await getDoc(userRef);
    if (!existing.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        displayName: user.displayName || user.email.split('@')[0],
        email: user.email,
        role: 'student',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(userRef, {
        displayName: user.displayName || existing.data().displayName,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
  }
}

export async function fetchSiteSettings(): Promise<SiteSettings> {
  try {
    const snap = await getDoc(doc(db, 'site_settings', 'main'));
    if (snap.exists()) {
      const data = snap.data() as Partial<SiteSettings>;
      return {
        ...SEED_SITE_SETTINGS,
        ...data,
        themeColors: {
          ...SEED_SITE_SETTINGS.themeColors!,
          ...(data.themeColors || {}),
        },
        sectionCopy: {
          ...SEED_SITE_SETTINGS.sectionCopy!,
          ...(data.sectionCopy || {}),
        },
        statsCounters: {
          ...SEED_SITE_SETTINGS.statsCounters!,
          ...(data.statsCounters || {}),
        },
        admissionBanner: {
          ...SEED_SITE_SETTINGS.admissionBanner!,
          ...(data.admissionBanner || {}),
        },
        heroTracks: Array.isArray(data.heroTracks)
          ? data.heroTracks
          : SEED_SITE_SETTINGS.heroTracks,
        campuses: Array.isArray(data.campuses)
          ? data.campuses
          : SEED_SITE_SETTINGS.campuses,
        offlinePrograms: Array.isArray(data.offlinePrograms)
          ? data.offlinePrograms
          : SEED_SITE_SETTINGS.offlinePrograms,
        onlineFeatures: Array.isArray(data.onlineFeatures)
          ? data.onlineFeatures
          : SEED_SITE_SETTINGS.onlineFeatures,
        offlineHighlights: Array.isArray(data.offlineHighlights)
          ? data.offlineHighlights
          : SEED_SITE_SETTINGS.offlineHighlights,
        studyResources: Array.isArray(data.studyResources)
          ? data.studyResources
          : SEED_SITE_SETTINGS.studyResources,
        testimonials: Array.isArray(data.testimonials)
          ? data.testimonials
          : SEED_SITE_SETTINGS.testimonials,
        teachers: Array.isArray(data.teachers)
          ? data.teachers
          : SEED_SITE_SETTINGS.teachers,
      };
    }
    return SEED_SITE_SETTINGS;
  } catch {
    return SEED_SITE_SETTINGS;
  }
}

export async function fetchCourses(isAdmin: boolean): Promise<{
  courses: Course[];
  fromFirestore: boolean;
}> {
  try {
    const q = isAdmin
      ? collection(db, 'courses')
      : query(collection(db, 'courses'), where('published', '==', true));
    const snap = await getDocs(q);
    if (snap.empty) {
      return { courses: SEED_COURSES, fromFirestore: false };
    }
    const items = snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<Course, 'id'>) }))
      .filter((c) => isAdmin || !c.trashed)
      .sort(
        (a, b) =>
          Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
          (b.enrolledCount || 0) - (a.enrolledCount || 0) ||
          a.title.localeCompare(b.title)
      );
    return { courses: items, fromFirestore: true };
  } catch {
    return { courses: SEED_COURSES, fromFirestore: false };
  }
}

export async function fetchCourseLessons(
  courseId: string,
  isAdmin: boolean,
  isEnrolled: boolean,
  lessonIdsFromSummary?: string[]
): Promise<Lesson[]> {
  try {
    if (isAdmin) {
      const snap = await getDocs(collection(db, 'courses', courseId, 'lessons'));
      if (!snap.empty) {
        return snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<Lesson, 'id'>) }))
          .sort((a, b) => a.orderIndex - b.orderIndex);
      }
    } else if (isEnrolled && lessonIdsFromSummary && lessonIdsFromSummary.length > 0) {
      const results = await Promise.all(
        lessonIdsFromSummary.map(async (lid) => {
          const d = await getDoc(doc(db, 'courses', courseId, 'lessons', lid));
          return d.exists() ? ({ id: d.id, ...(d.data() as Omit<Lesson, 'id'>) } as Lesson) : null;
        })
      );
      const valid = results.filter((x): x is Lesson => x !== null);
      if (valid.length > 0) {
        return valid.sort((a, b) => a.orderIndex - b.orderIndex);
      }
    } else {
      const snap = await getDocs(
        query(collection(db, 'courses', courseId, 'lessons'), where('isFreePreview', '==', true))
      );
      if (!snap.empty) {
        return snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<Lesson, 'id'>) }))
          .sort((a, b) => a.orderIndex - b.orderIndex);
      }
    }
  } catch {
    // Fallback cleanly to deterministic seed lessons for preview/offline resilience
  }
  return SEED_LESSONS_BY_COURSE[courseId] || [];
}

export async function fetchLiveClasses(isAdmin: boolean): Promise<LiveClass[]> {
  try {
    const q = isAdmin
      ? collection(db, 'live_classes')
      : query(collection(db, 'live_classes'), where('published', '==', true));
    const snap = await getDocs(q);
    if (snap.empty) return SEED_LIVE_CLASSES;
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<LiveClass, 'id'>) }))
      .filter((lc) => isAdmin || !lc.trashed);
  } catch {
    return SEED_LIVE_CLASSES;
  }
}

export async function fetchStudentEnrollments(uid: string): Promise<Enrollment[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'enrollments'), where('studentUid', '==', uid))
    );
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Enrollment, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'enrollments');
  }
}

export async function fetchAllEnrollments(): Promise<Enrollment[]> {
  try {
    const snap = await getDocs(collection(db, 'enrollments'));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Enrollment, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'enrollments');
  }
}

export async function fetchAllCoupons(): Promise<Coupon[]> {
  try {
    const snap = await getDocs(collection(db, 'coupons'));
    if (snap.empty) return SEED_COUPONS;
    return snap.docs.map((d) => d.data() as Coupon);
  } catch {
    return SEED_COUPONS;
  }
}

export async function validateCouponCode(codeRaw: string): Promise<Coupon | null> {
  const normalized = codeRaw.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  if (!normalized) return null;
  try {
    const snap = await getDoc(doc(db, 'coupons', normalized));
    if (snap.exists()) {
      const coupon = snap.data() as Coupon;
      return coupon.active ? coupon : null;
    }
  } catch {
    // Fall back to seed coupons if Firestore has not been seeded yet
  }
  const seed = SEED_COUPONS.find((c) => c.code === normalized && c.active);
  return seed || null;
}

export async function enrollStudentInCourse(params: {
  user: User;
  course: Course;
  amountPaidBdt: number;
  promoCodeUsed?: string;
}): Promise<Enrollment> {
  const { user, course, amountPaidBdt, promoCodeUsed } = params;
  const enrollmentId = `${user.uid}_${course.id}`;
  const payload: Omit<Enrollment, 'id'> = {
    studentUid: user.uid,
    studentName: user.displayName || user.email?.split('@')[0] || 'Student',
    studentEmail: user.email || '',
    courseId: course.id,
    courseTitle: course.title,
    amountPaidBdt,
    ...(promoCodeUsed ? { promoCodeUsed } : {}),
    status: 'active',
    completedLessonIds: [],
    quizScores: {},
    progressPercent: 0,
    enrolledAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'enrollments', enrollmentId), payload);
    return { id: enrollmentId, ...payload };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `enrollments/${enrollmentId}`);
  }
}

export async function updateEnrollmentProgress(params: {
  enrollmentId: string;
  completedLessonIds: string[];
  quizScores: Record<string, number>;
  progressPercent: number;
  status: EnrollmentStatus;
}): Promise<void> {
  const { enrollmentId, completedLessonIds, quizScores, progressPercent, status } = params;
  try {
    await updateDoc(doc(db, 'enrollments', enrollmentId), {
      completedLessonIds: completedLessonIds.slice(0, 100),
      quizScores,
      progressPercent,
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `enrollments/${enrollmentId}`);
  }
}

export async function issueCertificateForCourse(params: {
  user: User;
  course: Course;
  scorePercent: number;
}): Promise<Certificate> {
  const { user, course, scorePercent } = params;
  const cleanCoursePart = course.id.slice(0, 8).toUpperCase().replace(/[^A-Z0-9]/g, '');
  const cleanUidPart = user.uid.slice(0, 6).toUpperCase().replace(/[^A-Z0-9]/g, '');
  const certId = `AEC-2026-${cleanCoursePart}-${cleanUidPart}`;
  const issuedAtLabel = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const cert: Certificate = {
    certId,
    studentUid: user.uid,
    studentName: user.displayName || user.email || 'Student',
    courseId: course.id,
    courseTitle: course.title,
    scorePercent,
    issuedAtLabel,
    revoked: false,
    createdAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'certificates', certId), cert);
    return cert;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `certificates/${certId}`);
  }
}

export async function verifyCertificateById(certIdRaw: string): Promise<Certificate | null> {
  const clean = certIdRaw.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  if (!clean) return null;
  try {
    const snap = await getDoc(doc(db, 'certificates', clean));
    if (snap.exists()) {
      return snap.data() as Certificate;
    }
  } catch {
    // Check demo certificate fallback
  }
  return SEED_CERTIFICATES[clean] || null;
}

// ---------------- ADMIN MUTATIONS ----------------

export async function saveCourseAdmin(course: Course, isNew: boolean): Promise<void> {
  const courseRef = doc(db, 'courses', course.id);
  const payload = {
    id: course.id,
    title: course.title.trim(),
    subtitle: course.subtitle.trim(),
    category: course.category,
    level: course.level,
    instructorName: course.instructorName.trim(),
    instructorTitle: (course.instructorTitle || 'Senior Instructor').trim(),
    priceBdt: Number(course.priceBdt),
    originalPriceBdt: Number(course.originalPriceBdt || course.priceBdt),
    thumbnailUrl: course.thumbnailUrl || '',
    durationLabel: course.durationLabel || '6h 00m',
    lessonCount: Number(course.lessonCount || 0),
    featured: Boolean(course.featured),
    published: Boolean(course.published),
    trashed: Boolean(course.trashed),
    enrolledCount: Number(course.enrolledCount || 0),
    rating: Number(course.rating || 4.9),
    syllabusSummary: course.syllabusSummary || [],
    updatedAt: serverTimestamp(),
    ...(isNew ? { createdAt: serverTimestamp() } : {}),
  };
  try {
    if (isNew) {
      await setDoc(courseRef, payload);
    } else {
      await updateDoc(courseRef, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `courses/${course.id}`);
  }
}

export async function deleteCourseAdmin(courseId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'courses', courseId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `courses/${courseId}`);
  }
}

export async function saveLessonAdmin(
  course: Course,
  lesson: Lesson,
  isNew: boolean
): Promise<void> {
  const lessonRef = doc(db, 'courses', course.id, 'lessons', lesson.id);
  const lessonPayload = {
    id: lesson.id,
    courseId: course.id,
    moduleTitle: lesson.moduleTitle.trim(),
    title: lesson.title.trim(),
    orderIndex: Number(lesson.orderIndex),
    type: lesson.type,
    durationLabel: lesson.durationLabel || '10 mins',
    isFreePreview: Boolean(lesson.isFreePreview),
    videoUrl: lesson.videoUrl || '',
    notesMarkdown: lesson.notesMarkdown || '',
    quizQuestions: lesson.quizQuestions || [],
    updatedAt: serverTimestamp(),
    ...(isNew ? { createdAt: serverTimestamp() } : {}),
  };

  try {
    if (isNew) {
      await setDoc(lessonRef, lessonPayload);
    } else {
      await updateDoc(lessonRef, lessonPayload);
    }

    // Keep course syllabusSummary & lessonCount synced
    const existingSummary = [...(course.syllabusSummary || [])].filter(
      (item) => item.id !== lesson.id
    );
    existingSummary.push({
      id: lesson.id,
      moduleTitle: lesson.moduleTitle.trim(),
      title: lesson.title.trim(),
      orderIndex: Number(lesson.orderIndex),
      type: lesson.type,
      durationLabel: lesson.durationLabel || '10 mins',
      isFreePreview: Boolean(lesson.isFreePreview),
    });
    existingSummary.sort((a, b) => a.orderIndex - b.orderIndex);

    await updateDoc(doc(db, 'courses', course.id), {
      syllabusSummary: existingSummary.slice(0, 40),
      lessonCount: existingSummary.length,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.WRITE,
      `courses/${course.id}/lessons/${lesson.id}`
    );
  }
}

export async function deleteLessonAdmin(course: Course, lessonId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'courses', course.id, 'lessons', lessonId));
    const nextSummary = (course.syllabusSummary || []).filter((item) => item.id !== lessonId);
    await updateDoc(doc(db, 'courses', course.id), {
      syllabusSummary: nextSummary,
      lessonCount: nextSummary.length,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.DELETE,
      `courses/${course.id}/lessons/${lessonId}`
    );
  }
}

export async function saveLiveClassAdmin(item: LiveClass, isNew: boolean): Promise<void> {
  const ref = doc(db, 'live_classes', item.id);
  const payload = {
    id: item.id,
    title: item.title.trim(),
    track: item.track.trim(),
    instructorName: item.instructorName.trim(),
    scheduledAtLabel: item.scheduledAtLabel.trim(),
    durationMinutes: Number(item.durationMinutes),
    meetingLink: item.meetingLink || 'https://meet.google.com',
    seatsTotal: Number(item.seatsTotal || 150),
    seatsBooked: Number(item.seatsBooked || 0),
    published: Boolean(item.published),
    trashed: Boolean(item.trashed),
    updatedAt: serverTimestamp(),
    ...(isNew ? { createdAt: serverTimestamp() } : {}),
  };
  try {
    if (isNew) {
      await setDoc(ref, payload);
    } else {
      await updateDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `live_classes/${item.id}`);
  }
}

export async function deleteLiveClassAdmin(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'live_classes', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `live_classes/${id}`);
  }
}

export async function saveCouponAdmin(coupon: Coupon, isNew: boolean): Promise<void> {
  const code = coupon.code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  const ref = doc(db, 'coupons', code);
  const payload = {
    code,
    discountPercent: Number(coupon.discountPercent),
    description: coupon.description || '',
    active: Boolean(coupon.active),
    usageCount: Number(coupon.usageCount || 0),
    updatedAt: serverTimestamp(),
    ...(isNew ? { createdAt: serverTimestamp() } : {}),
  };
  try {
    if (isNew) {
      await setDoc(ref, payload);
    } else {
      await updateDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `coupons/${code}`);
  }
}

export async function deleteCouponAdmin(code: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'coupons', code));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `coupons/${code}`);
  }
}

export async function saveSiteSettingsAdmin(settings: SiteSettings): Promise<void> {
  try {
    const payload = {
      brandName: (settings.brandName || SEED_SITE_SETTINGS.brandName || "Alom's English Center").trim().slice(0, 120),
      hotline: (settings.hotline || SEED_SITE_SETTINGS.hotline || '16910 (24x7)').trim().slice(0, 60),
      supportEmail: (settings.supportEmail || SEED_SITE_SETTINGS.supportEmail || 'support@alomsenglish.com').trim().slice(0, 200),
      announcementText: (settings.announcementText || SEED_SITE_SETTINGS.announcementText).trim().slice(0, 300),
      announcementTextBn: (settings.announcementTextBn || SEED_SITE_SETTINGS.announcementTextBn || '').trim().slice(0, 300),
      announcementCta: (settings.announcementCta || 'Explore Batches').trim().slice(0, 80),
      announcementCtaBn: (settings.announcementCtaBn || 'ব্যাচ দেখুন').trim().slice(0, 80),
      announcementActive: Boolean(settings.announcementActive),
      heroHeadline: (settings.heroHeadline || SEED_SITE_SETTINGS.heroHeadline).trim().slice(0, 200),
      heroHeadlineBn: (settings.heroHeadlineBn || SEED_SITE_SETTINGS.heroHeadlineBn || '').trim().slice(0, 200),
      heroSubheadline: (settings.heroSubheadline || SEED_SITE_SETTINGS.heroSubheadline).trim().slice(0, 500),
      heroSubheadlineBn: (settings.heroSubheadlineBn || SEED_SITE_SETTINGS.heroSubheadlineBn || '').trim().slice(0, 500),
      heroExploreCtaBn: (settings.heroExploreCtaBn || SEED_SITE_SETTINGS.heroExploreCtaBn || '').trim().slice(0, 100),
      heroExploreCtaEn: (settings.heroExploreCtaEn || SEED_SITE_SETTINGS.heroExploreCtaEn || '').trim().slice(0, 100),
      floatingEnrollBn: (settings.floatingEnrollBn || SEED_SITE_SETTINGS.floatingEnrollBn || 'এখন ভর্তি হোন').trim().slice(0, 100),
      floatingEnrollEn: (settings.floatingEnrollEn || SEED_SITE_SETTINGS.floatingEnrollEn || 'Enroll Now').trim().slice(0, 100),
      floatingEnrollActive: settings.floatingEnrollActive !== false,
      featuredCouponCode: (settings.featuredCouponCode || 'ALOM20').trim().slice(0, 32),
      themeColors: {
        ...SEED_SITE_SETTINGS.themeColors!,
        ...(settings.themeColors || {}),
      },
      sectionCopy: {
        ...SEED_SITE_SETTINGS.sectionCopy!,
        ...(settings.sectionCopy || {}),
      },
      statsCounters: {
        ...SEED_SITE_SETTINGS.statsCounters!,
        ...(settings.statsCounters || {}),
      },
      admissionBanner: {
        ...SEED_SITE_SETTINGS.admissionBanner!,
        ...(settings.admissionBanner || {}),
      },
      heroTracks: (settings.heroTracks || SEED_SITE_SETTINGS.heroTracks || []).slice(0, 12),
      campuses: (settings.campuses || SEED_SITE_SETTINGS.campuses || []).slice(0, 16),
      offlinePrograms: (settings.offlinePrograms || SEED_SITE_SETTINGS.offlinePrograms || []).slice(0, 16),
      onlineFeatures: (settings.onlineFeatures || SEED_SITE_SETTINGS.onlineFeatures || []).slice(0, 12),
      offlineHighlights: (settings.offlineHighlights || SEED_SITE_SETTINGS.offlineHighlights || []).slice(0, 12),
      studyResources: (settings.studyResources || SEED_SITE_SETTINGS.studyResources || []).slice(0, 16),
      testimonials: (settings.testimonials || SEED_SITE_SETTINGS.testimonials || []).slice(0, 24),
      teachers: (settings.teachers || SEED_SITE_SETTINGS.teachers || []).slice(0, 24),
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'site_settings', 'main'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'site_settings/main');
  }
}

export async function grantEnrollmentAdmin(params: {
  studentUid: string;
  studentName: string;
  studentEmail: string;
  course: Course;
  amountPaidBdt: number;
}): Promise<void> {
  const { studentUid, studentName, studentEmail, course, amountPaidBdt } = params;
  const id = `${studentUid.trim()}_${course.id}`;
  try {
    await setDoc(doc(db, 'enrollments', id), {
      studentUid: studentUid.trim(),
      studentName: studentName.trim(),
      studentEmail: studentEmail.trim(),
      courseId: course.id,
      courseTitle: course.title,
      amountPaidBdt: Number(amountPaidBdt),
      promoCodeUsed: 'ADMIN_GRANT',
      status: 'active',
      completedLessonIds: [],
      quizScores: {},
      progressPercent: 0,
      enrolledAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `enrollments/${id}`);
  }
}

export async function updateEnrollmentStatusAdmin(
  enrollmentId: string,
  status: EnrollmentStatus
): Promise<void> {
  try {
    await updateDoc(doc(db, 'enrollments', enrollmentId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `enrollments/${enrollmentId}`);
  }
}

export async function fetchAdminsList(): Promise<AdminUser[]> {
  try {
    const snap = await getDocs(collection(db, 'admins'));
    return snap.docs.map((d) => d.data() as AdminUser);
  } catch {
    return [];
  }
}

export async function addAdminUser(admin: Omit<AdminUser, 'createdAt'>): Promise<void> {
  if (admin.email.trim().toLowerCase() !== SUPER_ADMIN_EMAIL.toLowerCase()) {
    throw new Error('Only the single authorized Super Admin account is permitted.');
  }
  try {
    await setDoc(doc(db, 'admins', admin.uid.trim()), {
      uid: admin.uid.trim(),
      email: SUPER_ADMIN_EMAIL,
      name: admin.name.trim(),
      role: 'super_admin',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `admins/${admin.uid}`);
  }
}

export async function removeAdminUser(uid: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'admins', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `admins/${uid}`);
  }
}

// ---------------- BRANCH MANAGERS, RECORDS & GUARDIAN PANELS ----------------

export async function fetchUsersDirectory(): Promise<UserProfile[]> {
  try {
    const snap = await getDocs(collection(db, 'users'));
    return snap.docs.map((d) => d.data() as UserProfile);
  } catch {
    return [];
  }
}

export async function fetchBranchManagers(): Promise<BranchManagerProfile[]> {
  try {
    const snap = await getDocs(collection(db, 'branch_managers'));
    if (snap.empty) return SEED_BRANCH_MANAGERS;
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<BranchManagerProfile, 'id'>),
    }));
  } catch {
    return SEED_BRANCH_MANAGERS;
  }
}

export async function saveBranchManagerAdmin(
  manager: BranchManagerProfile,
  isNew: boolean
): Promise<void> {
  const docId = isNew
    ? sanitizeSlug(manager.id || `bm-${manager.branchName}-${manager.email.split('@')[0]}`) || `bm-${Date.now()}`
    : manager.id;
  const ref = doc(db, 'branch_managers', docId);
  const payload = {
    id: docId,
    ...(manager.uid?.trim() ? { uid: manager.uid.trim().slice(0, 128) } : {}),
    email: manager.email.trim().toLowerCase().slice(0, 200),
    name: manager.name.trim().slice(0, 120),
    phone: (manager.phone || '').trim().slice(0, 32),
    branchName: manager.branchName.trim().slice(0, 120),
    active: Boolean(manager.active),
    updatedAt: serverTimestamp(),
    ...(isNew ? { createdAt: serverTimestamp() } : {}),
  };
  try {
    if (isNew) {
      await setDoc(ref, payload);
    } else {
      await updateDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `branch_managers/${docId}`);
  }
}

export async function deleteBranchManagerAdmin(managerId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'branch_managers', managerId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `branch_managers/${managerId}`);
  }
}

export async function fetchBranchRecords(params: {
  isAdmin: boolean;
  managerEmail?: string;
  studentEmail?: string;
  guardianEmail?: string;
}): Promise<BranchRecord[]> {
  try {
    if (params.isAdmin) {
      const snap = await getDocs(collection(db, 'branch_records'));
      if (snap.empty) return SEED_BRANCH_RECORDS;
      return snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<BranchRecord, 'id'>),
      }));
    }
    const collected = new Map<string, BranchRecord>();
    if (params.managerEmail) {
      const snap = await getDocs(
        query(collection(db, 'branch_records'), where('managerEmail', '==', params.managerEmail))
      );
      snap.docs.forEach((d) =>
        collected.set(d.id, { id: d.id, ...(d.data() as Omit<BranchRecord, 'id'>) })
      );
    }
    if (params.studentEmail) {
      const snap = await getDocs(
        query(collection(db, 'branch_records'), where('studentEmail', '==', params.studentEmail))
      );
      snap.docs.forEach((d) =>
        collected.set(d.id, { id: d.id, ...(d.data() as Omit<BranchRecord, 'id'>) })
      );
    }
    if (params.guardianEmail) {
      const snap = await getDocs(
        query(collection(db, 'branch_records'), where('guardianEmail', '==', params.guardianEmail))
      );
      snap.docs.forEach((d) =>
        collected.set(d.id, { id: d.id, ...(d.data() as Omit<BranchRecord, 'id'>) })
      );
    }
    return Array.from(collected.values());
  } catch {
    return params.isAdmin ? SEED_BRANCH_RECORDS : [];
  }
}

export async function saveBranchRecord(
  record: BranchRecord,
  isNew: boolean
): Promise<void> {
  const docId = isNew
    ? sanitizeSlug(record.id || `br-${record.recordType}-${Date.now()}`) || `br-${Date.now()}`
    : record.id;
  const ref = doc(db, 'branch_records', docId);
  const payload = {
    id: docId,
    branchName: record.branchName.trim().slice(0, 120),
    recordType: record.recordType,
    title: record.title.trim().slice(0, 180),
    ...(record.studentName?.trim() ? { studentName: record.studentName.trim().slice(0, 120) } : {}),
    ...(record.studentEmail?.trim() ? { studentEmail: record.studentEmail.trim().toLowerCase().slice(0, 200) } : {}),
    ...(record.guardianEmail?.trim() ? { guardianEmail: record.guardianEmail.trim().toLowerCase().slice(0, 200) } : {}),
    ...(record.batchName?.trim() ? { batchName: record.batchName.trim().slice(0, 120) } : {}),
    status: record.status,
    ...(typeof record.feePaidBdt === 'number' && !Number.isNaN(record.feePaidBdt)
      ? { feePaidBdt: Math.max(0, Math.min(500000, Number(record.feePaidBdt))) }
      : {}),
    ...(record.notes?.trim() ? { notes: record.notes.trim().slice(0, 600) } : {}),
    dateLabel: (record.dateLabel || 'Today').trim().slice(0, 80),
    managerEmail: record.managerEmail.trim().toLowerCase().slice(0, 200),
    ...(record.managerId?.trim() ? { managerId: record.managerId.trim().slice(0, 128) } : {}),
    updatedAt: serverTimestamp(),
    ...(isNew ? { createdAt: serverTimestamp() } : {}),
  };
  try {
    if (isNew) {
      await setDoc(ref, payload);
    } else {
      await updateDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `branch_records/${docId}`);
  }
}

export async function deleteBranchRecord(recordId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'branch_records', recordId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `branch_records/${recordId}`);
  }
}

export async function fetchGuardianReports(params: {
  isAdmin: boolean;
  guardianEmail?: string;
  studentEmail?: string;
}): Promise<GuardianReport[]> {
  try {
    if (params.isAdmin) {
      const snap = await getDocs(collection(db, 'guardian_reports'));
      if (snap.empty) return SEED_GUARDIAN_REPORTS;
      return snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<GuardianReport, 'id'>),
      }));
    }
    const collected = new Map<string, GuardianReport>();
    if (params.guardianEmail) {
      const snap = await getDocs(
        query(collection(db, 'guardian_reports'), where('guardianEmail', '==', params.guardianEmail))
      );
      snap.docs.forEach((d) =>
        collected.set(d.id, { id: d.id, ...(d.data() as Omit<GuardianReport, 'id'>) })
      );
    }
    if (params.studentEmail) {
      const snap = await getDocs(
        query(collection(db, 'guardian_reports'), where('studentEmail', '==', params.studentEmail))
      );
      snap.docs.forEach((d) =>
        collected.set(d.id, { id: d.id, ...(d.data() as Omit<GuardianReport, 'id'>) })
      );
    }
    return Array.from(collected.values());
  } catch {
    return params.isAdmin ? SEED_GUARDIAN_REPORTS : [];
  }
}

export async function saveGuardianReportAdmin(
  report: GuardianReport,
  isNew: boolean
): Promise<void> {
  const docId = isNew
    ? sanitizeSlug(report.id || `gr-${report.studentName}-${Date.now()}`) || `gr-${Date.now()}`
    : report.id;
  const ref = doc(db, 'guardian_reports', docId);
  const payload = {
    id: docId,
    guardianEmail: report.guardianEmail.trim().toLowerCase().slice(0, 200),
    guardianName: report.guardianName.trim().slice(0, 120),
    ...(report.relation?.trim() ? { relation: report.relation.trim().slice(0, 60) } : {}),
    studentName: report.studentName.trim().slice(0, 120),
    studentEmail: report.studentEmail.trim().toLowerCase().slice(0, 200),
    ...(report.branchName?.trim() ? { branchName: report.branchName.trim().slice(0, 120) } : {}),
    courseTitle: report.courseTitle.trim().slice(0, 160),
    progressPercent: Math.max(0, Math.min(100, Number(report.progressPercent || 0))),
    attendancePercent: Math.max(0, Math.min(100, Number(report.attendancePercent || 0))),
    quizScoreAvg: Math.max(0, Math.min(100, Number(report.quizScoreAvg || 0))),
    feeStatus: report.feeStatus,
    ...(report.mentorFeedback?.trim()
      ? { mentorFeedback: report.mentorFeedback.trim().slice(0, 600) }
      : {}),
    active: Boolean(report.active),
    updatedAt: serverTimestamp(),
    ...(isNew ? { createdAt: serverTimestamp() } : {}),
  };
  try {
    if (isNew) {
      await setDoc(ref, payload);
    } else {
      await updateDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `guardian_reports/${docId}`);
  }
}

export async function deleteGuardianReportAdmin(reportId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'guardian_reports', reportId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `guardian_reports/${reportId}`);
  }
}

export async function seedDatabaseWithDemoData(): Promise<void> {
  try {
    const batch = writeBatch(db);

    batch.set(doc(db, 'site_settings', 'main'), {
      ...SEED_SITE_SETTINGS,
      updatedAt: serverTimestamp(),
    });

    for (const coupon of SEED_COUPONS) {
      batch.set(doc(db, 'coupons', coupon.code), {
        ...coupon,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const live of SEED_LIVE_CLASSES) {
      batch.set(doc(db, 'live_classes', live.id), {
        ...live,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const cert of Object.values(SEED_CERTIFICATES)) {
      batch.set(doc(db, 'certificates', cert.certId), {
        ...cert,
        createdAt: serverTimestamp(),
      });
    }

    for (const course of SEED_COURSES) {
      batch.set(doc(db, 'courses', course.id), {
        ...course,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const bm of SEED_BRANCH_MANAGERS) {
      batch.set(doc(db, 'branch_managers', bm.id), {
        ...bm,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const br of SEED_BRANCH_RECORDS) {
      batch.set(doc(db, 'branch_records', br.id), {
        ...br,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const gr of SEED_GUARDIAN_REPORTS) {
      batch.set(doc(db, 'guardian_reports', gr.id), {
        ...gr,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();

    // Commit lessons per course in batches
    for (const [courseId, lessons] of Object.entries(SEED_LESSONS_BY_COURSE)) {
      const lessonBatch = writeBatch(db);
      for (const lesson of lessons) {
        lessonBatch.set(doc(db, 'courses', courseId, 'lessons', lesson.id), {
          ...lesson,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await lessonBatch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'seed_catalog_batch');
  }
}
