import type {
  Course,
  CourseCategory,
  CourseLevel,
  Enrollment,
  QuizQuestion,
} from '../types/lms';

export const COURSE_CATEGORIES: CourseCategory[] = [
  'IELTS',
  'Spoken English',
  'Grammar & Writing',
  'Academic (SSC/HSC)',
  'Kids English',
  'Business English',
];

export const COURSE_LEVELS: CourseLevel[] = [
  'Beginner',
  'Intermediate',
  'Advanced',
  'All Levels',
];

export function formatBdt(amount: number): string {
  const safe = Math.max(0, Math.round(amount));
  return `৳${safe.toLocaleString('en-US')}`;
}

export function calculateDiscountedPrice(
  priceBdt: number,
  discountPercent: number
): { finalPriceBdt: number; savingsBdt: number } {
  const safePrice = Math.max(0, priceBdt);
  const clampedDiscount = Math.min(100, Math.max(0, discountPercent));
  const savingsBdt = Math.round((safePrice * clampedDiscount) / 100);
  const finalPriceBdt = Math.max(0, safePrice - savingsBdt);
  return { finalPriceBdt, savingsBdt };
}

export interface QuizGradeResult {
  scorePercent: number;
  correctCount: number;
  totalCount: number;
  passed: boolean;
  questionResults: Array<{
    questionId: string;
    isCorrect: boolean;
    selectedIndex: number;
    correctIndex: number;
  }>;
}

export function gradeQuiz(
  questions: QuizQuestion[],
  selectedAnswers: Record<string, number>,
  passThresholdPercent = 60
): QuizGradeResult {
  if (questions.length === 0) {
    return {
      scorePercent: 100,
      correctCount: 0,
      totalCount: 0,
      passed: true,
      questionResults: [],
    };
  }

  let correctCount = 0;
  const questionResults = questions.map((q) => {
    const selectedIndex =
      typeof selectedAnswers[q.id] === 'number' ? selectedAnswers[q.id] : -1;
    const isCorrect = selectedIndex === q.correctIndex;
    if (isCorrect) {
      correctCount += 1;
    }
    return {
      questionId: q.id,
      isCorrect,
      selectedIndex,
      correctIndex: q.correctIndex,
    };
  });

  const scorePercent = Math.round((correctCount / questions.length) * 100);
  return {
    scorePercent,
    correctCount,
    totalCount: questions.length,
    passed: scorePercent >= passThresholdPercent,
    questionResults,
  };
}

export function calculateCourseProgress(
  completedLessonIds: string[],
  totalLessons: number
): number {
  if (totalLessons <= 0) {
    return 0;
  }
  const uniqueCompleted = new Set(completedLessonIds).size;
  return Math.min(100, Math.round((uniqueCompleted / totalLessons) * 100));
}

export interface CourseFilterOptions {
  category?: CourseCategory | 'All';
  level?: CourseLevel | 'All';
  searchQuery?: string;
  includeUnpublished?: boolean;
  includeTrashed?: boolean;
}

export function filterCourses(
  courses: Course[],
  options: CourseFilterOptions
): Course[] {
  const query = (options.searchQuery || '').trim().toLowerCase();
  return courses.filter((course) => {
    if (!options.includeTrashed && course.trashed) {
      return false;
    }
    if (!options.includeUnpublished && !course.published) {
      return false;
    }
    if (options.category && options.category !== 'All' && course.category !== options.category) {
      return false;
    }
    if (options.level && options.level !== 'All' && course.level !== options.level) {
      return false;
    }
    if (query) {
      const haystack = `${course.title} ${course.subtitle} ${course.category} ${course.instructorName}`.toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }
    return true;
  });
}

export interface AdminAnalyticsSummary {
  totalRevenueBdt: number;
  activeEnrollments: number;
  completedEnrollments: number;
  publishedCoursesCount: number;
  draftCoursesCount: number;
  avgProgressPercent: number;
  revenueByCategory: Array<{ category: string; revenueBdt: number; count: number }>;
}

export function computeAdminAnalytics(
  courses: Course[],
  enrollments: Enrollment[]
): AdminAnalyticsSummary {
  const courseCategoryMap = new Map<string, string>();
  let publishedCoursesCount = 0;
  let draftCoursesCount = 0;

  for (const c of courses) {
    courseCategoryMap.set(c.id, c.category);
    if (c.published) publishedCoursesCount += 1;
    else draftCoursesCount += 1;
  }

  let totalRevenueBdt = 0;
  let activeEnrollments = 0;
  let completedEnrollments = 0;
  let progressSum = 0;
  const catTotals = new Map<string, { revenueBdt: number; count: number }>();

  for (const e of enrollments) {
    if (e.status !== 'suspended') {
      totalRevenueBdt += e.amountPaidBdt || 0;
    }
    if (e.status === 'active') activeEnrollments += 1;
    if (e.status === 'completed') completedEnrollments += 1;
    progressSum += e.progressPercent || 0;

    const category = courseCategoryMap.get(e.courseId) || 'Other';
    const existing = catTotals.get(category) || { revenueBdt: 0, count: 0 };
    catTotals.set(category, {
      revenueBdt: existing.revenueBdt + (e.status !== 'suspended' ? e.amountPaidBdt || 0 : 0),
      count: existing.count + 1,
    });
  }

  const avgProgressPercent =
    enrollments.length > 0 ? Math.round(progressSum / enrollments.length) : 0;

  const revenueByCategory = Array.from(catTotals.entries())
    .map(([category, stats]) => ({
      category,
      revenueBdt: stats.revenueBdt,
      count: stats.count,
    }))
    .sort((a, b) => b.revenueBdt - a.revenueBdt);

  return {
    totalRevenueBdt,
    activeEnrollments,
    completedEnrollments,
    publishedCoursesCount,
    draftCoursesCount,
    avgProgressPercent,
    revenueByCategory,
  };
}

export function validateCourseDraft(input: {
  id: string;
  title: string;
  subtitle: string;
  instructorName: string;
  priceBdt: number;
}): string | null {
  if (!/^[a-zA-Z0-9_-]{2,128}$/.test(input.id)) {
    return 'Course slug ID must be 2–128 characters (letters, numbers, hyphens, or underscores).';
  }
  if (input.title.trim().length < 2 || input.title.trim().length > 160) {
    return 'Course title must be between 2 and 160 characters.';
  }
  if (input.subtitle.trim().length < 2 || input.subtitle.trim().length > 300) {
    return 'Course subtitle must be between 2 and 300 characters.';
  }
  if (input.instructorName.trim().length < 2 || input.instructorName.trim().length > 120) {
    return 'Instructor name must be between 2 and 120 characters.';
  }
  if (Number.isNaN(input.priceBdt) || input.priceBdt < 0 || input.priceBdt > 500000) {
    return 'Price must be between 0 and 500,000 BDT.';
  }
  return null;
}

export function sanitizeSlug(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function interpolateCounterValue(
  target: number,
  progressRatio: number,
  decimals = 0
): number {
  const clamped = Math.max(0, Math.min(1, progressRatio));
  const eased = 1 - Math.pow(1 - clamped, 3);
  const raw = target * eased;
  const factor = Math.pow(10, Math.max(0, decimals));
  return Math.round(raw * factor) / factor;
}

export function normalizeHexColor(hex: string | undefined, fallback: string): string {
  if (!hex) return fallback;
  const cleaned = hex.trim();
  return /^#[0-9a-fA-F]{6}$/.test(cleaned) ? cleaned.toUpperCase() : fallback;
}

import type {
  BranchRecord,
  GuardianReport,
  StudyResourceItem,
  StudyResourceTab,
} from '../types/lms';

export const STUDY_RESOURCE_TABS: StudyResourceTab[] = [
  'IELTS Mock Tests',
  'Spoken Phrasebooks',
  'HSC/SSC Notes',
  'Kids Worksheets',
];

export function filterStudyResourcesByTab(
  items: StudyResourceItem[],
  tab: StudyResourceTab
): StudyResourceItem[] {
  return items.filter((item) => item.tab === tab);
}

export interface BranchMetricsSummary {
  totalAdmissions: number;
  totalFeeCollectedBdt: number;
  attendancePresentCount: number;
  attendanceTotalCount: number;
  attendanceRatePercent: number;
  noticesCount: number;
  schedulesCount: number;
}

export function computeBranchRecordMetrics(
  records: BranchRecord[],
  branchName?: string
): BranchMetricsSummary {
  const scoped = branchName
    ? records.filter((r) => r.branchName.toLowerCase() === branchName.toLowerCase())
    : records;

  let totalAdmissions = 0;
  let totalFeeCollectedBdt = 0;
  let attendancePresentCount = 0;
  let attendanceTotalCount = 0;
  let noticesCount = 0;
  let schedulesCount = 0;

  for (const r of scoped) {
    if (r.recordType === 'admission') {
      totalAdmissions += 1;
      if (r.status === 'paid' || typeof r.feePaidBdt === 'number') {
        totalFeeCollectedBdt += Math.max(0, r.feePaidBdt || 0);
      }
    } else if (r.recordType === 'attendance') {
      attendanceTotalCount += 1;
      if (r.status === 'present') {
        attendancePresentCount += 1;
      }
    } else if (r.recordType === 'notice') {
      noticesCount += 1;
    } else if (r.recordType === 'schedule') {
      schedulesCount += 1;
    }
  }

  const attendanceRatePercent =
    attendanceTotalCount > 0
      ? Math.round((attendancePresentCount / attendanceTotalCount) * 100)
      : 0;

  return {
    totalAdmissions,
    totalFeeCollectedBdt,
    attendancePresentCount,
    attendanceTotalCount,
    attendanceRatePercent,
    noticesCount,
    schedulesCount,
  };
}

export interface GuardianSummaryMetrics {
  studentsLinked: number;
  avgProgressPercent: number;
  avgAttendancePercent: number;
  avgQuizScore: number;
  paidCount: number;
  dueCount: number;
}

export function computeGuardianSummary(reports: GuardianReport[]): GuardianSummaryMetrics {
  const active = reports.filter((r) => r.active);
  if (active.length === 0) {
    return {
      studentsLinked: 0,
      avgProgressPercent: 0,
      avgAttendancePercent: 0,
      avgQuizScore: 0,
      paidCount: 0,
      dueCount: 0,
    };
  }
  let prog = 0;
  let att = 0;
  let quiz = 0;
  let paidCount = 0;
  let dueCount = 0;

  for (const r of active) {
    prog += r.progressPercent || 0;
    att += r.attendancePercent || 0;
    quiz += r.quizScoreAvg || 0;
    if (r.feeStatus === 'Due') dueCount += 1;
    else paidCount += 1;
  }

  return {
    studentsLinked: active.length,
    avgProgressPercent: Math.round(prog / active.length),
    avgAttendancePercent: Math.round(att / active.length),
    avgQuizScore: Math.round(quiz / active.length),
    paidCount,
    dueCount,
  };
}

