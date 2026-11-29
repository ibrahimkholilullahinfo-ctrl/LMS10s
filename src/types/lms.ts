export type CourseCategory =
  | 'IELTS'
  | 'Spoken English'
  | 'Grammar & Writing'
  | 'Academic (SSC/HSC)'
  | 'Kids English'
  | 'Business English';

export type CourseLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels';

export type LessonType = 'video' | 'reading' | 'quiz';

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface SyllabusItem {
  id: string;
  moduleTitle: string;
  title: string;
  orderIndex: number;
  type: LessonType;
  durationLabel: string;
  isFreePreview: boolean;
}

export interface Course {
  id: string;
  title: string;
  subtitle: string;
  category: CourseCategory;
  level: CourseLevel;
  instructorName: string;
  instructorTitle?: string;
  priceBdt: number;
  originalPriceBdt?: number;
  thumbnailUrl?: string;
  durationLabel?: string;
  lessonCount?: number;
  featured?: boolean;
  published: boolean;
  trashed?: boolean;
  enrolledCount?: number;
  rating?: number;
  syllabusSummary?: SyllabusItem[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Lesson {
  id: string;
  courseId: string;
  moduleTitle: string;
  title: string;
  orderIndex: number;
  type: LessonType;
  durationLabel?: string;
  isFreePreview: boolean;
  videoUrl?: string;
  notesMarkdown?: string;
  quizQuestions?: QuizQuestion[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type EnrollmentStatus = 'active' | 'completed' | 'suspended';

export interface Enrollment {
  id?: string;
  studentUid: string;
  studentName: string;
  studentEmail: string;
  courseId: string;
  courseTitle: string;
  amountPaidBdt: number;
  promoCodeUsed?: string;
  status: EnrollmentStatus;
  completedLessonIds: string[];
  quizScores?: Record<string, number>;
  progressPercent: number;
  enrolledAt?: unknown;
  updatedAt?: unknown;
}

export interface LiveClass {
  id: string;
  title: string;
  track: string;
  instructorName: string;
  scheduledAtLabel: string;
  durationMinutes: number;
  meetingLink?: string;
  seatsTotal?: number;
  seatsBooked?: number;
  published: boolean;
  trashed?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Coupon {
  code: string;
  discountPercent: number;
  description?: string;
  active: boolean;
  usageCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ThemeColorsSettings {
  primaryAccent: string;
  bannerFrom: string;
  bannerVia: string;
  heroGlowColor: string;
  pageBg: string;
  centersBg: string;
  centersGlow: string;
  catalogBg: string;
  catalogGlow: string;
  onlineSectionBg: string;
  onlineAccent: string;
  offlineSectionBg: string;
  offlineAccent: string;
  footerBg: string;
  navbarBg: string;
  navbarText: string;
  spotlightEnabled: boolean;
  spotlightColor: string;
  animationsEnabled: boolean;
}

export interface HeroTrackItem {
  id: string;
  category: CourseCategory;
  titleBn: string;
  titleEn: string;
  badge: string;
  statusTagBn: string;
  statusTagEn: string;
  highlighted: boolean;
  colorFrom: string;
  colorTo: string;
}

export interface CampusItem {
  id: string;
  nameBn: string;
  nameEn: string;
  addressBn: string;
  addressEn: string;
}

export interface OfflineProgramItem {
  id: string;
  titleBn: string;
  titleEn: string;
  audienceBn: string;
  audienceEn: string;
  category: CourseCategory;
  imageUrl: string;
  highlighted: boolean;
}

export interface OnlineFeatureItem {
  id: string;
  tag: string;
  titleBn: string;
  titleEn: string;
  descBn: string;
  descEn: string;
  ctaBn: string;
  ctaEn: string;
  metricBadge: string;
}

export interface OfflineHighlightItem {
  id: string;
  titleBn: string;
  titleEn: string;
  descBn: string;
  descEn: string;
  imageUrl: string;
}

export type StudyResourceTab =
  | 'IELTS Mock Tests'
  | 'Spoken Phrasebooks'
  | 'HSC/SSC Notes'
  | 'Kids Worksheets';

export interface StudyResourceItem {
  id: string;
  tab: StudyResourceTab;
  titleBn: string;
  titleEn: string;
  descBn: string;
  descEn: string;
  ctaBn: string;
  ctaEn: string;
  metaBadge: string;
  imageUrl: string;
  category: CourseCategory;
}

export interface AdmissionBannerConfig {
  badgeBn: string;
  badgeEn: string;
  headlineBn: string;
  headlineEn: string;
  subBn: string;
  subEn: string;
  ctaBn: string;
  ctaEn: string;
  imageUrl: string;
}

export interface TestimonialItem {
  id: string;
  quoteBn: string;
  quoteEn: string;
  nameBn: string;
  nameEn: string;
  roleBn: string;
  roleEn: string;
}

export interface TeacherProfile {
  id: string;
  name: string;
  title: string;
  specialty: CourseCategory;
  studentsCount: number;
  rating: number;
  active: boolean;
  imageUrl: string;
}

export interface HomeSectionCopy {
  centerHeadingBn: string;
  centerHeadingEn: string;
  centerSubBn: string;
  centerSubEn: string;
  centerCtaBn: string;
  centerCtaEn: string;
  catalogHeadingBn: string;
  catalogHeadingEn: string;
  catalogSubBn: string;
  catalogSubEn: string;
  catalogExploreCtaBn: string;
  catalogExploreCtaEn: string;
  onlineHeadingBn: string;
  onlineHeadingEn: string;
  onlineSubBn: string;
  onlineSubEn: string;
  offlineHeadingBn: string;
  offlineHeadingEn: string;
  offlineSubBn: string;
  offlineSubEn: string;
  resourcesHeadingBn: string;
  resourcesHeadingEn: string;
  resourcesSubBn: string;
  resourcesSubEn: string;
  teachersHeadingBn: string;
  teachersHeadingEn: string;
  teachersSubBn: string;
  teachersSubEn: string;
  proofEyebrowBn: string;
  proofEyebrowEn: string;
  proofHeadingBn: string;
  proofHeadingEn: string;
  proofSubBn: string;
  proofSubEn: string;
  footerTaglineBn: string;
  footerTaglineEn: string;
  footerCopyrightBn: string;
  footerCopyrightEn: string;
}

export interface HomeStatsCounters {
  activeLearners: number;
  ratingScore: number;
  successRatePercent: number;
  campusBranches: number;
}

export interface SiteSettings {
  brandName?: string;
  hotline?: string;
  supportEmail?: string;
  announcementText: string;
  announcementTextBn?: string;
  announcementCta?: string;
  announcementCtaBn?: string;
  announcementActive: boolean;
  heroHeadline: string;
  heroHeadlineBn?: string;
  heroSubheadline: string;
  heroSubheadlineBn?: string;
  heroExploreCtaBn?: string;
  heroExploreCtaEn?: string;
  floatingEnrollBn?: string;
  floatingEnrollEn?: string;
  floatingEnrollActive?: boolean;
  featuredCouponCode?: string;
  themeColors?: ThemeColorsSettings;
  sectionCopy?: HomeSectionCopy;
  statsCounters?: HomeStatsCounters;
  admissionBanner?: AdmissionBannerConfig;
  heroTracks?: HeroTrackItem[];
  campuses?: CampusItem[];
  offlinePrograms?: OfflineProgramItem[];
  onlineFeatures?: OnlineFeatureItem[];
  offlineHighlights?: OfflineHighlightItem[];
  studyResources?: StudyResourceItem[];
  testimonials?: TestimonialItem[];
  teachers?: TeacherProfile[];
  updatedAt?: unknown;
}

export interface BranchManagerProfile {
  id: string;
  uid?: string;
  email: string;
  name: string;
  phone?: string;
  branchName: string;
  active: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type BranchRecordType = 'attendance' | 'admission' | 'notice' | 'schedule';
export type BranchRecordStatus = 'present' | 'absent' | 'paid' | 'due' | 'active' | 'published';

export interface BranchRecord {
  id: string;
  branchName: string;
  recordType: BranchRecordType;
  title: string;
  studentName?: string;
  studentEmail?: string;
  guardianEmail?: string;
  batchName?: string;
  status: BranchRecordStatus;
  feePaidBdt?: number;
  notes?: string;
  dateLabel: string;
  managerEmail: string;
  managerId?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type GuardianFeeStatus = 'Paid' | 'Due' | 'Scholarship';

export interface GuardianReport {
  id: string;
  guardianEmail: string;
  guardianName: string;
  relation?: string;
  studentName: string;
  studentEmail: string;
  branchName?: string;
  courseTitle: string;
  progressPercent: number;
  attendancePercent: number;
  quizScoreAvg: number;
  feeStatus: GuardianFeeStatus;
  mentorFeedback?: string;
  active: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Certificate {
  certId: string;
  studentUid: string;
  studentName: string;
  courseId: string;
  courseTitle: string;
  scorePercent: number;
  issuedAtLabel: string;
  revoked: boolean;
  createdAt?: unknown;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone?: string;
  role: 'student' | 'admin';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AdminUser {
  uid: string;
  email: string;
  name: string;
  role: 'super_admin' | 'admin';
  createdAt?: unknown;
}

export type AppView =
  | 'home'
  | 'course-detail'
  | 'classroom'
  | 'live-classes'
  | 'my-learning'
  | 'branch-manager'
  | 'guardian'
  | 'verify-cert'
  | 'admin';
