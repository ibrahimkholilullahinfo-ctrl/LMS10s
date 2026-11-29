import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCourseProgress,
  calculateDiscountedPrice,
  computeAdminAnalytics,
  filterCourses,
  formatBdt,
  gradeQuiz,
  sanitizeSlug,
  validateCourseDraft,
} from './lmsLogic';
import type { Course, Enrollment, QuizQuestion } from '../types/lms';

test('formatBdt formats currency cleanly without decimals', () => {
  assert.equal(formatBdt(2450), '৳2,450');
  assert.equal(formatBdt(-100), '৳0');
});

test('calculateDiscountedPrice applies percentage discount accurately', () => {
  const res = calculateDiscountedPrice(2500, 20);
  assert.equal(res.savingsBdt, 500);
  assert.equal(res.finalPriceBdt, 2000);

  const clamped = calculateDiscountedPrice(1000, 150);
  assert.equal(clamped.finalPriceBdt, 0);
});

test('gradeQuiz computes score, pass/fail, and per-question breakdown', () => {
  const questions: QuizQuestion[] = [
    {
      id: 'q1',
      question: 'Choose the correct tense:',
      options: ['She go', 'She goes', 'She going', 'She gone'],
      correctIndex: 1,
      explanation: 'Third person singular takes -es.',
    },
    {
      id: 'q2',
      question: 'Synonym of coherent:',
      options: ['Confusing', 'Logical', 'Broken', 'Loud'],
      correctIndex: 1,
      explanation: 'Coherent means logical and consistent.',
    },
  ];

  const pass = gradeQuiz(questions, { q1: 1, q2: 1 });
  assert.equal(pass.scorePercent, 100);
  assert.equal(pass.correctCount, 2);
  assert.equal(pass.passed, true);

  const fail = gradeQuiz(questions, { q1: 0, q2: 1 });
  assert.equal(fail.scorePercent, 50);
  assert.equal(fail.passed, false);
});

test('calculateCourseProgress deduplicates completed lesson IDs and caps at 100%', () => {
  assert.equal(calculateCourseProgress(['l1', 'l1', 'l2'], 4), 50);
  assert.equal(calculateCourseProgress(['l1', 'l2', 'l3', 'l4', 'l5'], 4), 100);
  assert.equal(calculateCourseProgress([], 0), 0);
});

test('filterCourses filters by published flag, category, and search query', () => {
  const courses: Course[] = [
    {
      id: 'ielts-1',
      title: 'IELTS Band 8 Mastery',
      subtitle: 'Academic & GT prep',
      category: 'IELTS',
      level: 'Intermediate',
      instructorName: 'Alomgir Hossain',
      priceBdt: 2450,
      published: true,
    },
    {
      id: 'draft-1',
      title: 'Draft Spoken Course',
      subtitle: 'Unpublished',
      category: 'Spoken English',
      level: 'Beginner',
      instructorName: 'Nusrat Jahan',
      priceBdt: 1200,
      published: false,
    },
  ];

  assert.equal(filterCourses(courses, {}).length, 1);
  assert.equal(filterCourses(courses, { includeUnpublished: true }).length, 2);
  assert.equal(filterCourses(courses, { category: 'IELTS' }).length, 1);
  assert.equal(filterCourses(courses, { searchQuery: 'alomgir' }).length, 1);
  assert.equal(filterCourses(courses, { searchQuery: 'nonexistent' }).length, 0);
});

test('computeAdminAnalytics aggregates revenue, statuses, and average progress', () => {
  const courses: Course[] = [
    {
      id: 'c1',
      title: 'IELTS Pro',
      subtitle: 'Test',
      category: 'IELTS',
      level: 'All Levels',
      instructorName: 'Alomgir',
      priceBdt: 2000,
      published: true,
    },
    {
      id: 'c2',
      title: 'Spoken Draft',
      subtitle: 'Test',
      category: 'Spoken English',
      level: 'Beginner',
      instructorName: 'Nusrat',
      priceBdt: 1000,
      published: false,
    },
  ];
  const enrollments: Enrollment[] = [
    {
      studentUid: 'u1',
      studentName: 'Rahim',
      studentEmail: 'r@example.com',
      courseId: 'c1',
      courseTitle: 'IELTS Pro',
      amountPaidBdt: 2000,
      status: 'active',
      completedLessonIds: ['l1'],
      progressPercent: 50,
    },
    {
      studentUid: 'u2',
      studentName: 'Karim',
      studentEmail: 'k@example.com',
      courseId: 'c1',
      courseTitle: 'IELTS Pro',
      amountPaidBdt: 1600,
      status: 'completed',
      completedLessonIds: ['l1', 'l2'],
      progressPercent: 100,
    },
  ];

  const stats = computeAdminAnalytics(courses, enrollments);
  assert.equal(stats.totalRevenueBdt, 3600);
  assert.equal(stats.activeEnrollments, 1);
  assert.equal(stats.completedEnrollments, 1);
  assert.equal(stats.publishedCoursesCount, 1);
  assert.equal(stats.draftCoursesCount, 1);
  assert.equal(stats.avgProgressPercent, 75);
  assert.equal(stats.revenueByCategory[0].category, 'IELTS');
});

import {
  formatLocalizedBdt,
  getCategoryLabel,
  getLocalizedCourseFields,
  toLocalizedDigits,
} from '../i18n/translations';
import { interpolateCounterValue, normalizeHexColor } from './lmsLogic';

test('validateCourseDraft rejects invalid slug or negative price and sanitizeSlug normalizes text', () => {
  assert.equal(sanitizeSlug("Alom's IELTS Band 8!"), 'alom-s-ielts-band-8');
  assert.notEqual(
    validateCourseDraft({
      id: 'bad slug!',
      title: 'Valid Title',
      subtitle: 'Valid Subtitle',
      instructorName: 'Alom',
      priceBdt: 1000,
    }),
    null
  );
  assert.equal(
    validateCourseDraft({
      id: 'ielts-band-8',
      title: 'IELTS Band 8',
      subtitle: 'Complete preparation',
      instructorName: 'Alomgir Hossain',
      priceBdt: 2450,
    }),
    null
  );
});

test('multi-language helpers format Bengali digits, BDT currency, and course titles accurately', () => {
  assert.equal(toLocalizedDigits('12,400+', 'bn'), '১২,৪০০+');
  assert.equal(toLocalizedDigits('12,400+', 'en'), '12,400+');
  assert.equal(formatLocalizedBdt(2450, 'bn'), '৳২,৪৫০');
  assert.equal(formatLocalizedBdt(2450, 'en'), '৳2,450');
  assert.equal(getCategoryLabel('Spoken English', 'bn'), 'স্পোকেন ইংলিশ');
  assert.equal(getCategoryLabel('Spoken English', 'en'), 'Spoken English');

  const sample: Course = {
    id: 'ielts-band-8-mastery',
    title: 'IELTS Academic & GT Band 8.0 Complete Mastery',
    subtitle: 'Full prep',
    category: 'IELTS',
    level: 'Intermediate',
    instructorName: 'Alomgir Hossain',
    priceBdt: 2450,
    published: true,
  };
  assert.match(getLocalizedCourseFields(sample, 'bn').title, /ব্যান্ড ৮\.০/);
  assert.equal(getLocalizedCourseFields(sample, 'en').title, sample.title);
});

test('animated counter interpolation, trashed filter exclusion, and hex validation work cleanly', () => {
  assert.equal(interpolateCounterValue(12450, 0, 0), 0);
  assert.equal(interpolateCounterValue(12450, 1, 0), 12450);
  assert.equal(interpolateCounterValue(4.9, 1, 1), 4.9);
  assert.ok(interpolateCounterValue(1000, 0.5, 0) > 500);

  assert.equal(normalizeHexColor('#1cab55', '#000000'), '#1CAB55');
  assert.equal(normalizeHexColor('invalid', '#1CAB55'), '#1CAB55');

  const trashedCourse: Course = {
    id: 'old-course',
    title: 'Archived Course',
    subtitle: 'Old batch',
    category: 'IELTS',
    level: 'Beginner',
    instructorName: 'Alom',
    priceBdt: 500,
    published: true,
    trashed: true,
  };
  assert.equal(filterCourses([trashedCourse], {}).length, 0);
  assert.equal(filterCourses([trashedCourse], { includeTrashed: true }).length, 1);
});

import {
  computeBranchRecordMetrics,
  computeGuardianSummary,
  filterStudyResourcesByTab,
} from './lmsLogic';
import type { BranchRecord, GuardianReport, StudyResourceItem } from '../types/lms';

test('filterStudyResourcesByTab isolates matching Study Hub tab resources', () => {
  const resources: StudyResourceItem[] = [
    {
      id: 'r1',
      tab: 'IELTS Mock Tests',
      titleBn: 'মক ১',
      titleEn: 'IELTS Mock 1',
      descBn: 'বিবরণ',
      descEn: 'Desc',
      ctaBn: 'শুরু',
      ctaEn: 'Start',
      metaBadge: 'Free',
      imageUrl: '/img1.jpg',
      category: 'IELTS',
    },
    {
      id: 'r2',
      tab: 'Spoken Phrasebooks',
      titleBn: 'স্পোকেন',
      titleEn: 'Spoken Phrases',
      descBn: 'বিবরণ',
      descEn: 'Desc',
      ctaBn: 'শুরু',
      ctaEn: 'Start',
      metaBadge: 'PDF',
      imageUrl: '/img2.jpg',
      category: 'Spoken English',
    },
  ];

  assert.equal(filterStudyResourcesByTab(resources, 'IELTS Mock Tests').length, 1);
  assert.equal(filterStudyResourcesByTab(resources, 'Spoken Phrasebooks')[0].id, 'r2');
  assert.equal(filterStudyResourcesByTab(resources, 'Kids Worksheets').length, 0);
});

test('computeBranchRecordMetrics and computeGuardianSummary aggregate counts accurately', () => {
  const records: BranchRecord[] = [
    {
      id: 'rec-1',
      branchName: 'Uttara Campus',
      recordType: 'admission',
      title: 'IELTS Admission',
      status: 'paid',
      feePaidBdt: 2450,
      dateLabel: 'Nov 30',
      managerEmail: 'uttara@aloms.com',
    },
    {
      id: 'rec-2',
      branchName: 'Uttara Campus',
      recordType: 'attendance',
      title: 'Morning Batch',
      status: 'present',
      dateLabel: 'Nov 30',
      managerEmail: 'uttara@aloms.com',
    },
    {
      id: 'rec-3',
      branchName: 'Uttara Campus',
      recordType: 'attendance',
      title: 'Evening Batch',
      status: 'absent',
      dateLabel: 'Nov 30',
      managerEmail: 'uttara@aloms.com',
    },
    {
      id: 'rec-4',
      branchName: 'Mirpur-10 Campus',
      recordType: 'notice',
      title: 'Holiday Notice',
      status: 'published',
      dateLabel: 'Nov 30',
      managerEmail: 'mirpur@aloms.com',
    },
  ];

  const uttaraStats = computeBranchRecordMetrics(records, 'Uttara Campus');
  assert.equal(uttaraStats.totalAdmissions, 1);
  assert.equal(uttaraStats.totalFeeCollectedBdt, 2450);
  assert.equal(uttaraStats.attendancePresentCount, 1);
  assert.equal(uttaraStats.attendanceRatePercent, 50);

  const reports: GuardianReport[] = [
    {
      id: 'g1',
      guardianEmail: 'parent@example.com',
      guardianName: 'Farhana Akter',
      studentName: 'Nadia Islam',
      studentEmail: 'nadia@example.com',
      courseTitle: 'IELTS Mastery',
      progressPercent: 80,
      attendancePercent: 90,
      quizScoreAvg: 88,
      feeStatus: 'Paid',
      active: true,
    },
    {
      id: 'g2',
      guardianEmail: 'parent@example.com',
      guardianName: 'Farhana Akter',
      studentName: 'Rafi Islam',
      studentEmail: 'rafi@example.com',
      courseTitle: 'Kids Phonics',
      progressPercent: 60,
      attendancePercent: 100,
      quizScoreAvg: 92,
      feeStatus: 'Due',
      active: true,
    },
  ];

  const summary = computeGuardianSummary(reports);
  assert.equal(summary.studentsLinked, 2);
  assert.equal(summary.avgProgressPercent, 70);
  assert.equal(summary.avgAttendancePercent, 95);
  assert.equal(summary.avgQuizScore, 90);
  assert.equal(summary.paidCount, 1);
  assert.equal(summary.dueCount, 1);
});


