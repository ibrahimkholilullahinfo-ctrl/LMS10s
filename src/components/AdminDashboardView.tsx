import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArchiveRestore,
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  CreditCard,
  Database,
  Download,
  Edit3,
  Globe,
  GraduationCap,
  Layers,
  LayoutDashboard,
  Mail,
  Maximize2,
  Minimize2,
  Moon,
  Palette,
  Plus,
  Search,
  Settings,
  Shield,
  Sparkles,
  Sun,
  Tag,
  Trash2,
  TrendingUp,
  UserCheck,
  Users,
  Video,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type {
  BranchManagerProfile,
  Coupon,
  Course,
  CourseCategory,
  CourseLevel,
  Enrollment,
  EnrollmentStatus,
  GuardianFeeStatus,
  GuardianReport,
  Lesson,
  LessonType,
  LiveClass,
  QuizQuestion,
  SiteSettings,
  TeacherProfile,
} from '../types/lms';
import {
  computeAdminAnalytics,
  COURSE_CATEGORIES,
  COURSE_LEVELS,
  formatBdt,
  sanitizeSlug,
  validateCourseDraft,
} from '../utils/lmsLogic';
import { SEED_SITE_SETTINGS } from '../data/seedCatalog';
import { SUPER_ADMIN_EMAIL } from '../lib/firebase';
import { UI_COPY, type AppLanguage } from '../i18n/translations';
import { AnimatedCounter } from './AnimatedCounter';
import { AdminWebsiteCmsTab } from './AdminWebsiteCmsTab';

type AdminTab =
  | 'dashboard'
  | 'courses'
  | 'students'
  | 'teachers'
  | 'live-classes'
  | 'exams'
  | 'payments'
  | 'website'
  | 'colors'
  | 'admins'
  | 'trash'
  | 'settings';

interface AdminDashboardViewProps {
  user: User | null;
  isAdmin: boolean;
  courses: Course[];
  enrollments: Enrollment[];
  liveClasses: LiveClass[];
  coupons: Coupon[];
  siteSettings: SiteSettings;
  branchManagers: BranchManagerProfile[];
  guardianReports: GuardianReport[];
  firestoreSeeded: boolean;
  onSignIn: () => void;
  onVisitWebsite: () => void;
  onOpenPortal: (view: 'branch-manager' | 'my-learning' | 'guardian') => void;
  onSeedDatabase: () => Promise<void>;
  onSaveCourse: (course: Course, isNew: boolean) => Promise<void>;
  onDeleteCourse: (courseId: string) => Promise<void>;
  onFetchLessonsForCourse: (courseId: string) => Promise<Lesson[]>;
  onSaveLesson: (course: Course, lesson: Lesson, isNew: boolean) => Promise<void>;
  onDeleteLesson: (course: Course, lessonId: string) => Promise<void>;
  onGrantEnrollment: (params: {
    studentUid: string;
    studentName: string;
    studentEmail: string;
    course: Course;
    amountPaidBdt: number;
  }) => Promise<void>;
  onUpdateEnrollmentStatus: (enrollmentId: string, status: EnrollmentStatus) => Promise<void>;
  onSaveLiveClass: (item: LiveClass, isNew: boolean) => Promise<void>;
  onDeleteLiveClass: (id: string) => Promise<void>;
  onSaveCoupon: (coupon: Coupon, isNew: boolean) => Promise<void>;
  onDeleteCoupon: (code: string) => Promise<void>;
  onSaveSiteSettings: (settings: SiteSettings) => Promise<void>;
  onSaveBranchManager: (manager: BranchManagerProfile, isNew: boolean) => Promise<void>;
  onDeleteBranchManager: (managerId: string) => Promise<void>;
  onSaveGuardianReport: (report: GuardianReport, isNew: boolean) => Promise<void>;
  onDeleteGuardianReport: (reportId: string) => Promise<void>;
  lang: AppLanguage;
}

const THUMBNAIL_PRESETS = [
  {
    label: 'IELTS Studio Desk',
    url: '/src/assets/images/course_ielts_mastery_1795966048880.jpg',
  },
  {
    label: 'Spoken English Broadcast',
    url: '/src/assets/images/course_spoken_english_1795966048554.jpg',
  },
  {
    label: 'Grammar & Writing Notebook',
    url: '/src/assets/images/course_grammar_writing_1795966049746.jpg',
  },
  {
    label: 'Kids Phonics Desk',
    url: '/src/assets/images/course_kids_english_1795966049784.jpg',
  },
  {
    label: 'Hero Masterclass',
    url: '/src/assets/images/hero_aloms_english_1795966049002.jpg',
  },
  {
    label: 'Teacher Mentor Studio',
    url: '/src/assets/images/teacher_mentor_studio_1795970287988.jpg',
  },
  {
    label: 'Study Notes & Mock Tests',
    url: '/src/assets/images/study_notes_mocktest_1795970288489.jpg',
  },
  {
    label: 'Smart English Classroom',
    url: '/src/assets/images/smart_english_classroom_1795970288741.jpg',
  },
  {
    label: 'Editorial Typography Card (No Photo)',
    url: '',
  },
];

const CATEGORY_COLORS: Record<string, string> = {
  IELTS: '#38BDF8',
  'Spoken English': '#F97316',
  'Grammar & Writing': '#FACC15',
  'Academic (SSC/HSC)': '#10B981',
  'Kids English': '#3B82F6',
  'Business English': '#A855F7',
};

const ANALYTICS_SERIES: Record<
  '7D' | '30D' | '3M' | '1Y',
  { labels: string[]; students: number[]; enrollments: number[]; revenue: number[] }
> = {
  '7D': {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    students: [42, 56, 51, 68, 74, 89, 96],
    enrollments: [28, 39, 34, 48, 52, 66, 72],
    revenue: [22, 31, 29, 41, 45, 58, 65],
  },
  '30D': {
    labels: ['Nov 1', 'Nov 7', 'Nov 14', 'Nov 21', 'Nov 25', 'Nov 30'],
    students: [34, 52, 48, 64, 82, 95],
    enrollments: [26, 40, 38, 49, 68, 84],
    revenue: [18, 28, 26, 36, 54, 71],
  },
  '3M': {
    labels: ['Sep', 'Oct (1)', 'Oct (2)', 'Nov (1)', 'Nov (2)', 'Current'],
    students: [45, 58, 63, 72, 85, 98],
    enrollments: [32, 42, 46, 56, 70, 88],
    revenue: [24, 34, 39, 48, 62, 79],
  },
  '1Y': {
    labels: ['Q1', 'Q2', 'Q3', 'Oct', 'Nov', 'Dec'],
    students: [30, 48, 61, 74, 88, 99],
    enrollments: [20, 35, 45, 58, 72, 90],
    revenue: [15, 29, 40, 52, 67, 84],
  },
};

export function AdminDashboardView({
  user,
  isAdmin,
  courses,
  enrollments,
  liveClasses,
  coupons,
  siteSettings,
  branchManagers,
  guardianReports,
  firestoreSeeded,
  onSignIn,
  onVisitWebsite,
  onOpenPortal,
  onSeedDatabase,
  onSaveCourse,
  onDeleteCourse,
  onFetchLessonsForCourse,
  onSaveLesson,
  onDeleteLesson,
  onGrantEnrollment,
  onUpdateEnrollmentStatus,
  onSaveLiveClass,
  onDeleteLiveClass,
  onSaveCoupon,
  onDeleteCoupon,
  onSaveSiteSettings,
  onSaveBranchManager,
  onDeleteBranchManager,
  onSaveGuardianReport,
  onDeleteGuardianReport,
  lang,
}: AdminDashboardViewProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem('aec_admin_theme') !== 'light';
    } catch {
      return true;
    }
  });
  const [globalSearch, setGlobalSearch] = useState('');
  const [chartRange, setChartRange] = useState<'7D' | '30D' | '3M' | '1Y'>('30D');
  const [notifOpen, setNotifOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [nowClock, setNowClock] = useState(() => new Date());

  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  // Course editor state
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [isNewCourse, setIsNewCourse] = useState(false);
  const [courseFormError, setCourseFormError] = useState<string | null>(null);

  // Lesson builder state
  const [lessonCourse, setLessonCourse] = useState<Course | null>(null);
  const [courseLessons, setCourseLessons] = useState<Lesson[]>([]);
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
  const [isNewLesson, setIsNewLesson] = useState(false);
  const [quizJsonInput, setQuizJsonInput] = useState('[]');

  // Enrollment management state
  const [enrollmentSearch, setEnrollmentSearch] = useState('');
  const [showGrantForm, setShowGrantForm] = useState(false);
  const [grantForm, setGrantForm] = useState({
    studentUid: '',
    studentName: '',
    studentEmail: '',
    courseId: courses[0]?.id || '',
    amountPaidBdt: 0,
  });

  // Live class editor state
  const [editingLive, setEditingLive] = useState<LiveClass | null>(null);
  const [isNewLive, setIsNewLive] = useState(false);

  // Teacher editor state
  const [editingTeacher, setEditingTeacher] = useState<TeacherProfile | null>(null);
  const [isNewTeacher, setIsNewTeacher] = useState(false);

  // Coupon & Brand Settings state
  const [newCoupon, setNewCoupon] = useState({
    code: '',
    discountPercent: 20,
    description: '',
  });
  const [brandDraft, setBrandDraft] = useState({
    brandName: siteSettings.brandName || "Alom's English Center",
    hotline: siteSettings.hotline || '16910 (24x7)',
    supportEmail: siteSettings.supportEmail || 'support@alomsenglish.com',
    featuredCouponCode: siteSettings.featuredCouponCode || 'ALOM20',
  });

  // Branch Manager & Guardian Role Assignment forms
  const [newBmForm, setNewBmForm] = useState({
    name: '',
    email: '',
    phone: '',
    branchName: 'Uttara Campus',
  });
  const [newGuardianForm, setNewGuardianForm] = useState({
    guardianEmail: '',
    guardianName: '',
    relation: 'Parent',
    studentName: '',
    studentEmail: '',
    branchName: 'Uttara Campus',
    courseTitle: courses[0]?.title || 'IELTS Academic & GT Band 8.0 Complete Mastery',
    progressPercent: 80,
    attendancePercent: 95,
    quizScoreAvg: 88,
    feeStatus: 'Paid' as GuardianFeeStatus,
    mentorFeedback: '',
  });

  useEffect(() => {
    const id = window.setInterval(() => setNowClock(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    setBrandDraft({
      brandName: siteSettings.brandName || "Alom's English Center",
      hotline: siteSettings.hotline || '16910 (24x7)',
      supportEmail: siteSettings.supportEmail || 'support@alomsenglish.com',
      featuredCouponCode: siteSettings.featuredCouponCode || 'ALOM20',
    });
  }, [siteSettings]);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    try {
      localStorage.setItem('aec_admin_theme', next ? 'dark' : 'light');
    } catch {
      // ignore
    }
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      // ignore browser fullscreen restrictions
    }
  };

  const activeCourses = useMemo(() => courses.filter((c) => !c.trashed), [courses]);
  const trashedCourses = useMemo(() => courses.filter((c) => Boolean(c.trashed)), [courses]);
  const activeLiveClasses = useMemo(() => liveClasses.filter((l) => !l.trashed), [liveClasses]);
  const trashedLiveClasses = useMemo(() => liveClasses.filter((l) => Boolean(l.trashed)), [liveClasses]);

  const teachersList = useMemo(
    () =>
      siteSettings.teachers && siteSettings.teachers.length > 0
        ? siteSettings.teachers
        : SEED_SITE_SETTINGS.teachers!,
    [siteSettings.teachers]
  );

  const analytics = useMemo(
    () => computeAdminAnalytics(activeCourses, enrollments),
    [activeCourses, enrollments]
  );

  const kpiMetrics = useMemo(() => {
    const catalogLearners = activeCourses.reduce((acc, c) => acc + (c.enrolledCount || 0), 0);
    const liveEnrollmentsCount = analytics.activeEnrollments + analytics.completedEnrollments;
    const totalStudents =
      liveEnrollmentsCount > 0 ? liveEnrollmentsCount : Math.max(catalogLearners, siteSettings.statsCounters?.activeLearners || 12450);

    const estRevenue = activeCourses.reduce(
      (acc, c) => acc + (c.priceBdt || 0) * Math.max(1, Math.round((c.enrolledCount || 10) * 0.05)),
      0
    );
    const totalRevenue = analytics.totalRevenueBdt > 0 ? analytics.totalRevenueBdt : estRevenue;

    return {
      totalStudents,
      totalCourses: activeCourses.length,
      totalTeachers: teachersList.length,
      totalRevenue,
    };
  }, [activeCourses, analytics, teachersList.length, siteSettings.statsCounters?.activeLearners]);

  const categoryDistribution = useMemo(() => {
    const counts = new Map<string, number>();
    for (const c of activeCourses) {
      counts.set(c.category, (counts.get(c.category) || 0) + Math.max(1, c.enrolledCount || 1));
    }
    const total = Array.from(counts.values()).reduce((a, b) => a + b, 0) || 1;
    let offset = 0;
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([category, val]) => {
        const pct = Math.round((val / total) * 100);
        const seg = {
          category,
          pct,
          color: CATEGORY_COLORS[category] || '#38BDF8',
          offset,
        };
        offset += pct;
        return seg;
      });
  }, [activeCourses]);

  const topCourses = useMemo(
    () =>
      [...activeCourses]
        .sort((a, b) => (b.enrolledCount || 0) - (a.enrolledCount || 0))
        .slice(0, 6),
    [activeCourses]
  );

  const filteredCourses = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return activeCourses;
    return activeCourses.filter((c) =>
      `${c.title} ${c.category} ${c.instructorName}`.toLowerCase().includes(q)
    );
  }, [activeCourses, globalSearch]);

  const filteredEnrollments = useMemo(() => {
    const q = (enrollmentSearch || globalSearch).trim().toLowerCase();
    if (!q) return enrollments;
    return enrollments.filter((e) =>
      `${e.studentName} ${e.studentEmail} ${e.courseTitle} ${e.status}`
        .toLowerCase()
        .includes(q)
    );
  }, [enrollments, enrollmentSearch, globalSearch]);

  const gateT = UI_COPY[lang].adminGate;

  if (!user || !isAdmin) {
    return (
      <section className="max-w-2xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-[#0B1228] border border-white/15 rounded-2xl p-8 sm:p-10 text-white shadow-2xl">
          <div className="flex items-center gap-3 text-amber-400">
            <Shield className="w-6 h-6 shrink-0" />
            <h1 className="text-xl font-extrabold">{gateT.title}</h1>
          </div>
          <p className="mt-3 text-sm text-slate-300 leading-relaxed">{gateT.desc}</p>
          {user ? (
            <div className="mt-5 p-4 bg-amber-500/10 border border-amber-400/30 rounded-xl text-xs text-amber-200">
              Signed in as <span className="font-semibold">{user.email}</span>. Admin controls are restricted exclusively to the single Super Admin account (<span className="font-mono">{SUPER_ADMIN_EMAIL}</span>).
            </div>
          ) : (
            <div className="mt-6">
              <button
                type="button"
                onClick={onSignIn}
                className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-orange-600 hover:opacity-95 text-white text-sm font-bold rounded-xl transition-opacity cursor-pointer shadow-lg shadow-orange-500/25"
              >
                {gateT.signInBtn}
              </button>
            </div>
          )}
        </div>
      </section>
    );
  }

  const notify = (msg: string) => setStatusNotice(msg);

  // Surface tokens for Dark / Light Mode matching the attached midnight-navy & orange screenshot
  const shellBg = isDark ? 'bg-[#050816] text-slate-100' : 'bg-slate-100 text-slate-900';
  const sidebarBg = isDark
    ? 'bg-[#060A17] border-r border-white/10 text-slate-200'
    : 'bg-white border-r border-slate-200 text-slate-800';
  const topbarBg = isDark
    ? 'bg-[#060A17]/95 border-b border-white/10'
    : 'bg-white/95 border-b border-slate-200';
  const panelCls = isDark
    ? 'bg-[#0B1228]/90 border border-white/10 text-slate-100 shadow-[0_12px_36px_rgba(0,0,0,0.45)]'
    : 'bg-white border border-slate-200 text-slate-900 shadow-sm';
  const subPanelCls = isDark
    ? 'bg-[#070C1D] border border-white/10'
    : 'bg-slate-50 border border-slate-200';
  const inputCls = isDark
    ? 'w-full h-10 px-3 rounded-xl bg-[#050914] border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400'
    : 'w-full h-10 px-3 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-orange-500';
  const mutedText = isDark ? 'text-slate-400' : 'text-slate-500';

  const handleOpenNewCourse = () => {
    setCourseFormError(null);
    setIsNewCourse(true);
    setEditingCourse({
      id: '',
      title: '',
      subtitle: '',
      category: 'IELTS',
      level: 'Intermediate',
      instructorName: 'Alomgir Hossain',
      instructorTitle: 'Lead Instructor',
      priceBdt: 1500,
      originalPriceBdt: 2500,
      thumbnailUrl: THUMBNAIL_PRESETS[0].url,
      durationLabel: '10h 00m',
      lessonCount: 0,
      featured: false,
      published: true,
      trashed: false,
      enrolledCount: 0,
      rating: 4.9,
      syllabusSummary: [],
    });
  };

  const handleSaveCourseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCourse) return;
    const finalId = isNewCourse
      ? sanitizeSlug(editingCourse.id || editingCourse.title)
      : editingCourse.id;
    const validationErr = validateCourseDraft({
      id: finalId,
      title: editingCourse.title,
      subtitle: editingCourse.subtitle,
      instructorName: editingCourse.instructorName,
      priceBdt: Number(editingCourse.priceBdt),
    });
    if (validationErr) {
      setCourseFormError(validationErr);
      return;
    }
    setCourseFormError(null);
    setBusyAction('save-course');
    try {
      await onSaveCourse({ ...editingCourse, id: finalId }, isNewCourse);
      setEditingCourse(null);
      notify(`Saved course "${editingCourse.title}".`);
    } finally {
      setBusyAction(null);
    }
  };

  const handleOpenLessonManager = async (course: Course) => {
    setLessonCourse(course);
    setEditingLesson(null);
    setBusyAction('load-lessons');
    try {
      const list = await onFetchLessonsForCourse(course.id);
      setCourseLessons(list);
    } finally {
      setBusyAction(null);
    }
  };

  const handleStartNewLesson = (defaultType: LessonType = 'video') => {
    if (!lessonCourse) return;
    const nextIdx = courseLessons.length + 1;
    setIsNewLesson(true);
    const defaultLesson: Lesson = {
      id: `${lessonCourse.id.slice(0, 12)}-l${nextIdx}`,
      courseId: lessonCourse.id,
      moduleTitle: 'Module 1: Core Lessons',
      title: '',
      orderIndex: nextIdx,
      type: defaultType,
      durationLabel: '12:00',
      isFreePreview: false,
      videoUrl: '',
      notesMarkdown: '',
      quizQuestions:
        defaultType === 'quiz'
          ? [
              {
                id: `q-${Date.now()}`,
                question: 'Sample English grammar question?',
                options: ['Option A', 'Option B', 'Option C', 'Option D'],
                correctIndex: 0,
                explanation: 'Explain the grammar rule here.',
              },
            ]
          : [],
    };
    setEditingLesson(defaultLesson);
    setQuizJsonInput(JSON.stringify(defaultLesson.quizQuestions || [], null, 2));
  };

  const handleSaveLessonSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lessonCourse || !editingLesson) return;
    let parsedQuiz: QuizQuestion[] = editingLesson.quizQuestions || [];
    if (editingLesson.type === 'quiz') {
      try {
        const parsed = JSON.parse(quizJsonInput);
        if (Array.isArray(parsed)) parsedQuiz = parsed;
      } catch {
        notify('Invalid Quiz JSON format. Fix quiz questions JSON before saving.');
        return;
      }
    }
    const cleanId = isNewLesson
      ? sanitizeSlug(editingLesson.id || `${lessonCourse.id}-${editingLesson.title}`)
      : editingLesson.id;

    setBusyAction('save-lesson');
    try {
      const updatedLesson: Lesson = {
        ...editingLesson,
        id: cleanId,
        quizQuestions: parsedQuiz,
      };
      await onSaveLesson(lessonCourse, updatedLesson, isNewLesson);
      const refreshed = await onFetchLessonsForCourse(lessonCourse.id);
      setCourseLessons(refreshed);
      setEditingLesson(null);
      notify(`Saved lesson "${updatedLesson.title}".`);
    } finally {
      setBusyAction(null);
    }
  };

  const handleExportEnrollmentsCsv = () => {
    const header = ['Student Name', 'Email', 'Course', 'Paid BDT', 'Progress %', 'Status'];
    const rows = enrollments.map((e) => [
      `"${e.studentName.replace(/"/g, '""')}"`,
      `"${e.studentEmail}"`,
      `"${e.courseTitle.replace(/"/g, '""')}"`,
      String(e.amountPaidBdt),
      String(e.progressPercent),
      e.status,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'aloms-english-enrollments.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const navItems: Array<{
    id: AdminTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }> = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'courses', label: 'Course Management', icon: <BookOpen className="w-4 h-4" />, badge: activeCourses.length },
    { id: 'students', label: 'Student Management', icon: <Users className="w-4 h-4" /> },
    { id: 'teachers', label: 'Teacher Management', icon: <GraduationCap className="w-4 h-4" /> },
    { id: 'live-classes', label: 'Live Class Management', icon: <Video className="w-4 h-4" /> },
    { id: 'exams', label: 'Examination', icon: <ClipboardCheck className="w-4 h-4" /> },
    { id: 'payments', label: 'Payment Management', icon: <CreditCard className="w-4 h-4" /> },
    { id: 'website', label: 'Website Management', icon: <Globe className="w-4 h-4" /> },
    { id: 'colors', label: 'Color Management', icon: <Palette className="w-4 h-4" /> },
    { id: 'admins', label: 'Security & Access', icon: <Shield className="w-4 h-4" /> },
    {
      id: 'trash',
      label: 'Trash / Recycle Bin',
      icon: <Trash2 className="w-4 h-4" />,
      badge: trashedCourses.length + trashedLiveClasses.length,
    },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  // SVG chart helper coordinates
  const series = ANALYTICS_SERIES[chartRange];
  const buildPolyline = (pts: number[]) => {
    const w = 480;
    const h = 160;
    return pts
      .map((val, idx) => {
        const x = 24 + (idx * (w - 48)) / Math.max(1, pts.length - 1);
        const y = h - 20 - ((val / 100) * (h - 36));
        return `${x},${y}`;
      })
      .join(' ');
  };

  const formattedDate = nowClock.toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const formattedTime = nowClock.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const recentFeed = useMemo(() => {
    if (enrollments.length > 0) {
      return enrollments.slice(0, 5).map((e, i) => ({
        id: e.id || String(i),
        title: e.status === 'completed' ? 'Course completed' : 'New student enrolled',
        sub: `${e.studentName} · ${formatBdt(e.amountPaidBdt)}`,
        time: `${(i + 1) * 4}m ago`,
        color: i % 2 === 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-sky-500/20 text-sky-400',
      }));
    }
    return [
      { id: 'f1', title: 'New student registered', sub: 'Rahim Ahmed · Spoken Pro', time: '2m ago', color: 'bg-emerald-500/20 text-emerald-400' },
      { id: 'f2', title: 'Payment received', sub: '৳2,450 · IELTS Band 8.0', time: '5m ago', color: 'bg-sky-500/20 text-sky-400' },
      { id: 'f3', title: 'Live class scheduled', sub: activeLiveClasses[0]?.title || 'Grammar Clinic', time: '10m ago', color: 'bg-purple-500/20 text-purple-400' },
      { id: 'f4', title: 'New exam created', sub: 'IELTS Cohesion Diagnostic', time: '15m ago', color: 'bg-amber-500/20 text-amber-400' },
      { id: 'f5', title: 'Course published', sub: activeCourses[0]?.title || 'Spoken English', time: '20m ago', color: 'bg-emerald-500/20 text-emerald-400' },
    ];
  }, [enrollments, activeLiveClasses, activeCourses]);

  return (
    <div className={`min-h-screen flex flex-col lg:flex-row transition-colors ${shellBg}`}>
      {/* LEFT MIDNIGHT-NAVY SIDEBAR matching user's AEC reference screenshot */}
      <aside className={`w-full lg:w-64 shrink-0 flex flex-col justify-between p-4 ${sidebarBg}`}>
        <div>
          {/* Brand Emblem */}
          <div className="flex items-center gap-3 px-2 py-2.5 mb-4">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 via-orange-500 to-rose-600 p-0.5 shadow-lg shadow-orange-500/30 shrink-0">
              <div className="w-full h-full rounded-full bg-[#090E23] flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-amber-400" />
              </div>
            </div>
            <div className="min-w-0">
              <p className="text-base font-extrabold tracking-tight font-display leading-none">
                AEC
              </p>
              <p className={`text-[10px] font-semibold mt-1 truncate ${mutedText}`}>
                ALOMS English Center
              </p>
            </div>
          </div>

          <nav aria-label="Admin sections" className="space-y-1">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-[#FF9F1C] to-[#F97316] text-white shadow-lg shadow-orange-500/25'
                      : isDark
                        ? 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                  </span>
                  {typeof item.badge === 'number' && item.badge > 0 ? (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono ${
                        active ? 'bg-white/25 text-white' : 'bg-white/10 text-slate-400'
                      }`}
                    >
                      {item.badge}
                    </span>
                  ) : (
                    <ChevronDown
                      className={`w-3.5 h-3.5 shrink-0 opacity-60 ${active ? 'text-white' : ''}`}
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Sidebar Promo Card */}
        <div className="mt-6 space-y-3">
          <div className="rounded-2xl p-4 bg-gradient-to-br from-[#0F2557] via-[#0B173D] to-[#080E26] border border-sky-400/25 text-white text-center shadow-lg">
            <div className="w-10 h-10 rounded-full bg-sky-500/20 border border-sky-400/30 flex items-center justify-center mx-auto mb-2">
              <GraduationCap className="w-5 h-5 text-sky-300" />
            </div>
            <p className="text-xs font-extrabold">Learn English</p>
            <p className="text-[11px] text-sky-200/80 mb-3">Build Your Future</p>
            <button
              type="button"
              onClick={onVisitWebsite}
              className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:opacity-95 text-slate-950 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Visit Website</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className={`text-[10px] text-center leading-relaxed ${mutedText}`}>
            © 2026 AEC — ALOMS English Center
            <br />
            All Rights Reserved.
          </p>
        </div>
      </aside>

      {/* RIGHT WORKSPACE */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* TOP HEADER BAR */}
        <header className={`sticky top-0 z-30 px-4 sm:px-6 h-16 flex items-center justify-between gap-4 backdrop-blur ${topbarBg}`}>
          <div className="relative flex-1 max-w-md">
            <Search className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${mutedText}`} />
            <input
              type="search"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Search anything... (Ctrl + K)"
              className={`w-full h-10 pl-10 pr-4 rounded-full text-xs border focus:outline-none ${
                isDark
                  ? 'bg-[#0C142B] border-white/10 text-white placeholder:text-slate-400 focus:border-amber-400'
                  : 'bg-slate-100 border-slate-200 text-slate-900 placeholder:text-slate-500 focus:border-orange-500'
              }`}
            />
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {!firestoreSeeded && (
              <button
                type="button"
                disabled={busyAction === 'seed'}
                onClick={async () => {
                  setBusyAction('seed');
                  try {
                    await onSeedDatabase();
                    notify('Demo catalog synced to Firestore database.');
                  } finally {
                    setBusyAction(null);
                  }
                }}
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
              >
                <Database className="w-3.5 h-3.5" />
                <span>{busyAction === 'seed' ? 'Syncing...' : 'Sync Firestore'}</span>
              </button>
            )}

            {/* Dark / Light Mode Switch */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle Dark or Light Admin Mode"
              className={`px-3 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 border cursor-pointer transition-colors ${
                isDark
                  ? 'bg-[#0D1631] border-white/15 text-amber-300 hover:bg-white/10'
                  : 'bg-slate-100 border-slate-200 text-slate-800 hover:bg-slate-200'
              }`}
            >
              {isDark ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-indigo-600" />}
              <span className="hidden sm:inline">{isDark ? 'Dark / Light' : 'Light / Dark'}</span>
            </button>

            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label="Toggle Fullscreen"
              className={`p-2 rounded-xl border cursor-pointer ${
                isDark ? 'border-white/10 bg-[#0D1631] text-slate-300 hover:text-white' : 'border-slate-200 bg-slate-100 text-slate-700'
              }`}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((p) => !p)}
                aria-label="Notifications"
                className={`relative p-2 rounded-xl border cursor-pointer ${
                  isDark ? 'border-white/10 bg-[#0D1631] text-slate-300 hover:text-white' : 'border-slate-200 bg-slate-100 text-slate-700'
                }`}
              >
                <Bell className="w-4 h-4" />
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center">
                  {recentFeed.length}
                </span>
              </button>
              {notifOpen && (
                <div className={`absolute right-0 mt-2 w-72 rounded-2xl p-3 z-40 border shadow-2xl ${panelCls}`}>
                  <p className="text-xs font-bold mb-2">Recent Alerts</p>
                  <div className="space-y-2">
                    {recentFeed.slice(0, 3).map((n) => (
                      <div key={n.id} className={`p-2 rounded-lg text-[11px] ${subPanelCls}`}>
                        <p className="font-semibold">{n.title}</p>
                        <p className={mutedText}>{n.sub}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('students')}
              aria-label="Student Messages"
              className={`relative p-2 rounded-xl border cursor-pointer hidden sm:flex ${
                isDark ? 'border-white/10 bg-[#0D1631] text-slate-300 hover:text-white' : 'border-slate-200 bg-slate-100 text-slate-700'
              }`}
            >
              <Mail className="w-4 h-4" />
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center">
                2
              </span>
            </button>

            {/* Super Admin Profile */}
            <div className="flex items-center gap-2.5 pl-1">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-sky-400 to-indigo-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                {(user.displayName || user.email || 'SA').slice(0, 2).toUpperCase()}
              </div>
              <div className="hidden xl:block leading-tight">
                <p className="text-xs font-bold">
                  {user.displayName || 'Super Admin'}
                </p>
                <p className={`text-[10px] ${mutedText}`}>Administrator</p>
              </div>
            </div>
          </div>
        </header>

        {/* MAIN CONTENT */}
        <main className="flex-1 p-4 sm:p-6 space-y-6">
          {statusNotice && (
            <div className="bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 px-4 py-3 rounded-xl flex items-center justify-between gap-4 text-xs font-semibold">
              <span>{statusNotice}</span>
              <button
                type="button"
                onClick={() => setStatusNotice(null)}
                className="underline cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* ================= DASHBOARD OVERVIEW TAB ================= */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* WELCOME HERO BANNER matching screenshot */}
              <div
                className={`relative overflow-hidden rounded-2xl border p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6 ${
                  isDark
                    ? 'bg-gradient-to-r from-[#09122C] via-[#0B173D] to-[#081534] border-sky-400/20'
                    : 'bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border-slate-800 text-white'
                }`}
              >
                <div className="flex items-center gap-4 z-10">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-amber-400/25 to-orange-500/30 border border-amber-400/50 flex items-center justify-center shrink-0 shadow-[0_0_24px_rgba(251,191,36,0.28)]">
                    <Sparkles className="w-7 h-7 text-amber-400" />
                  </div>
                  <div>
                    <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                      Welcome Back,{' '}
                      <span className="text-amber-400">Super Admin!</span>
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-300 mt-1">
                      Manage your English Center with excellence.
                    </p>
                  </div>
                </div>

                {/* Live Date & Digital Clock Card */}
                <div className="z-10 rounded-2xl bg-white/[0.06] backdrop-blur border border-white/15 px-5 py-3.5 text-white shrink-0">
                  <p className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{formattedDate}</span>
                  </p>
                  <p className="text-2xl font-extrabold font-mono tabular-nums tracking-tight mt-1">
                    {formattedTime}
                  </p>
                  <p className="text-[11px] text-emerald-400 font-semibold mt-1 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Live Online</span>
                  </p>
                </div>

                {/* Campus Building Visual on Right */}
                <div className="hidden xl:block relative w-64 h-28 rounded-2xl overflow-hidden border border-white/15 shrink-0 z-10">
                  <img
                    src="/src/assets/images/hero_aloms_english_1795966049002.jpg"
                    alt="AEC Campus"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover opacity-80"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent flex flex-col justify-end p-3">
                    <p className="text-xs font-extrabold text-white">AEC</p>
                    <p className="text-[10px] text-sky-200">ALOMS English Center</p>
                  </div>
                </div>
              </div>

              {/* 4 VIBRANT GRADIENT KPI CARDS WITH ANIMATED COUNTERS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <button
                  type="button"
                  onClick={() => setActiveTab('students')}
                  className="text-left rounded-2xl p-5 bg-gradient-to-br from-[#0B63F6] via-[#0750D6] to-[#0034A5] text-white shadow-lg shadow-blue-600/25 hover:scale-[1.01] transition-transform cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center">
                      <Users className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-xs font-bold text-emerald-200 flex items-center gap-1">
                      <TrendingUp className="w-3.5 h-3.5" /> +12.5%
                    </span>
                  </div>
                  <p className="mt-4 text-3xl font-extrabold font-mono tabular-nums">
                    <AnimatedCounter value={kpiMetrics.totalStudents} durationMs={1150} />
                  </p>
                  <div className="mt-1 flex items-center justify-between">
                    <p className="text-xs text-blue-100 font-medium">Total Students</p>
                    <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('courses')}
                  className="text-left rounded-2xl p-5 bg-gradient-to-br from-[#079E68] via-[#048458] to-[#025E40] text-white shadow-lg shadow-emerald-600/25 hover:scale-[1.01] transition-transform cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center">
                      <BookOpen className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-xs font-bold text-emerald-200 flex items-center gap-1">
                      <TrendingUp className="w-3.5 h-3.5" /> +8.3%
                    </span>
                  </div>
                  <p className="mt-4 text-3xl font-extrabold font-mono tabular-nums">
                    <AnimatedCounter value={kpiMetrics.totalCourses} durationMs={900} />
                  </p>
                  <div className="mt-1 flex items-center justify-between">
                    <p className="text-xs text-emerald-100 font-medium">Total Courses</p>
                    <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('teachers')}
                  className="text-left rounded-2xl p-5 bg-gradient-to-br from-[#8B3DFF] via-[#6D28D9] to-[#4C1D95] text-white shadow-lg shadow-purple-600/25 hover:scale-[1.01] transition-transform cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center">
                      <GraduationCap className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-xs font-bold text-purple-200 flex items-center gap-1">
                      <TrendingUp className="w-3.5 h-3.5" /> +15.2%
                    </span>
                  </div>
                  <p className="mt-4 text-3xl font-extrabold font-mono tabular-nums">
                    <AnimatedCounter value={kpiMetrics.totalTeachers} durationMs={850} />
                  </p>
                  <div className="mt-1 flex items-center justify-between">
                    <p className="text-xs text-purple-100 font-medium">Total Teachers</p>
                    <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('payments')}
                  className="text-left rounded-2xl p-5 bg-gradient-to-br from-[#F59E0B] via-[#EA580C] to-[#C2410C] text-white shadow-lg shadow-orange-600/25 hover:scale-[1.01] transition-transform cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center">
                      <CreditCard className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-xs font-bold text-amber-100 flex items-center gap-1">
                      <TrendingUp className="w-3.5 h-3.5" /> +20.1%
                    </span>
                  </div>
                  <p className="mt-4 text-3xl font-extrabold font-mono tabular-nums">
                    <AnimatedCounter
                      value={kpiMetrics.totalRevenue}
                      prefix="৳"
                      durationMs={1250}
                    />
                  </p>
                  <div className="mt-1 flex items-center justify-between">
                    <p className="text-xs text-amber-100 font-medium">Total Revenue</p>
                    <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>
              </div>

              {/* MIDDLE ANALYTICS ROW */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                {/* Analytics Overview Multi-Line SVG Chart */}
                <div className={`xl:col-span-5 rounded-2xl p-5 ${panelCls}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <h2 className="text-sm font-extrabold flex items-center gap-2">
                      <Activity className="w-4 h-4 text-amber-400" />
                      <span>Analytics Overview</span>
                    </h2>
                    <div className="flex items-center gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/10">
                      {(['7D', '30D', '3M', '1Y'] as const).map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setChartRange(r)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                            chartRange === r
                              ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950'
                              : mutedText
                          }`}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-[11px] mb-2">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-sky-400" /> Students
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Enrollments
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-purple-400" /> Revenue
                    </span>
                  </div>

                  <svg viewBox="0 0 480 175" className="w-full h-44 overflow-visible">
                    {[35, 70, 105, 140].map((y) => (
                      <line
                        key={y}
                        x1="20"
                        y1={y}
                        x2="465"
                        y2={y}
                        stroke={isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)'}
                        strokeDasharray="3 3"
                      />
                    ))}
                    <polyline
                      fill="none"
                      stroke="#38BDF8"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={buildPolyline(series.students)}
                    />
                    <polyline
                      fill="none"
                      stroke="#F59E0B"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={buildPolyline(series.enrollments)}
                    />
                    <polyline
                      fill="none"
                      stroke="#A855F7"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={buildPolyline(series.revenue)}
                    />
                    {series.labels.map((lbl, idx) => {
                      const x = 24 + (idx * 432) / Math.max(1, series.labels.length - 1);
                      return (
                        <text
                          key={lbl}
                          x={x}
                          y={168}
                          textAnchor="middle"
                          fontSize="10"
                          fill={isDark ? '#94A3B8' : '#64748B'}
                        >
                          {lbl}
                        </text>
                      );
                    })}
                  </svg>
                </div>

                {/* Course Distribution Donut Chart */}
                <div className={`xl:col-span-4 rounded-2xl p-5 ${panelCls}`}>
                  <h2 className="text-sm font-extrabold mb-4">Course Distribution</h2>
                  <div className="flex flex-col sm:flex-row items-center gap-5">
                    <div className="relative w-36 h-36 shrink-0">
                      <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                        <circle
                          cx="50"
                          cy="50"
                          r="38"
                          fill="transparent"
                          stroke={isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)'}
                          strokeWidth="12"
                        />
                        {categoryDistribution.map((seg) => {
                          const circ = 2 * Math.PI * 38;
                          const dash = (seg.pct / 100) * circ;
                          const gap = circ - dash;
                          const offsetPx = -(seg.offset / 100) * circ;
                          return (
                            <circle
                              key={seg.category}
                              cx="50"
                              cy="50"
                              r="38"
                              fill="transparent"
                              stroke={seg.color}
                              strokeWidth="12"
                              strokeDasharray={`${dash} ${gap}`}
                              strokeDashoffset={offsetPx}
                            />
                          );
                        })}
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                        <p className="text-2xl font-extrabold font-mono tabular-nums">
                          <AnimatedCounter value={activeCourses.length} durationMs={850} />
                        </p>
                        <p className={`text-[10px] ${mutedText}`}>Courses</p>
                      </div>
                    </div>

                    <div className="flex-1 w-full space-y-2 text-xs">
                      {categoryDistribution.map((seg) => (
                        <div key={seg.category} className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-2 min-w-0">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: seg.color }}
                            />
                            <span className="truncate">{seg.category}</span>
                          </span>
                          <span className="font-mono font-bold tabular-nums">
                            <AnimatedCounter value={seg.pct} suffix="%" durationMs={900} />
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Recent Activities */}
                <div className={`xl:col-span-3 rounded-2xl p-5 flex flex-col justify-between ${panelCls}`}>
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h2 className="text-sm font-extrabold">Recent Activities</h2>
                      <button
                        type="button"
                        onClick={() => setActiveTab('students')}
                        className="text-[11px] font-semibold text-sky-400 hover:underline cursor-pointer"
                      >
                        View All →
                      </button>
                    </div>
                    <div className="space-y-2.5">
                      {recentFeed.map((act) => (
                        <div key={act.id} className="flex items-start justify-between gap-2.5 text-xs">
                          <div className="flex items-start gap-2.5 min-w-0">
                            <span className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${act.color}`}>
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            </span>
                            <div className="min-w-0">
                              <p className="font-semibold truncate">{act.title}</p>
                              <p className={`text-[11px] truncate ${mutedText}`}>{act.sub}</p>
                            </div>
                          </div>
                          <span className={`text-[10px] shrink-0 ${mutedText}`}>{act.time}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* 5 QUICK ACTION GRADIENT CARDS */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('courses');
                    handleOpenNewCourse();
                  }}
                  className="p-4 rounded-2xl bg-gradient-to-r from-[#0284C7] to-[#2563EB] text-white text-left flex items-center justify-between gap-2 shadow-md hover:opacity-95 cursor-pointer"
                >
                  <div>
                    <p className="text-xs font-extrabold">Add Course</p>
                    <p className="text-[10px] text-sky-100">Create new course</p>
                  </div>
                  <Plus className="w-4 h-4 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('students');
                    setShowGrantForm(true);
                  }}
                  className="p-4 rounded-2xl bg-gradient-to-r from-[#059669] to-[#047857] text-white text-left flex items-center justify-between gap-2 shadow-md hover:opacity-95 cursor-pointer"
                >
                  <div>
                    <p className="text-xs font-extrabold">Add Student</p>
                    <p className="text-[10px] text-emerald-100">Register enrollment</p>
                  </div>
                  <Users className="w-4 h-4 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('live-classes');
                    setIsNewLive(true);
                    setEditingLive({
                      id: `live-${Date.now()}`,
                      title: '',
                      track: 'IELTS',
                      instructorName: 'Alomgir Hossain',
                      scheduledAtLabel: 'Friday · 8:00 PM BST',
                      durationMinutes: 60,
                      meetingLink: 'https://meet.google.com',
                      seatsTotal: 150,
                      seatsBooked: 0,
                      published: true,
                      trashed: false,
                    });
                  }}
                  className="p-4 rounded-2xl bg-gradient-to-r from-[#7C3AED] to-[#5B21B6] text-white text-left flex items-center justify-between gap-2 shadow-md hover:opacity-95 cursor-pointer"
                >
                  <div>
                    <p className="text-xs font-extrabold">Start Live Class</p>
                    <p className="text-[10px] text-purple-100">Schedule session</p>
                  </div>
                  <Video className="w-4 h-4 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('exams')}
                  className="p-4 rounded-2xl bg-gradient-to-r from-[#F59E0B] to-[#EA580C] text-white text-left flex items-center justify-between gap-2 shadow-md hover:opacity-95 cursor-pointer"
                >
                  <div>
                    <p className="text-xs font-extrabold">Create Exam</p>
                    <p className="text-[10px] text-amber-100">Build diagnostic quiz</p>
                  </div>
                  <ClipboardCheck className="w-4 h-4 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('website')}
                  className="p-4 rounded-2xl bg-gradient-to-r from-[#0EA5E9] to-[#0369A1] text-white text-left flex items-center justify-between gap-2 shadow-md hover:opacity-95 cursor-pointer col-span-2 sm:col-span-1"
                >
                  <div>
                    <p className="text-xs font-extrabold">Edit Home CMS</p>
                    <p className="text-[10px] text-sky-100">Website &amp; colors</p>
                  </div>
                  <Globe className="w-4 h-4 shrink-0" />
                </button>
              </div>

              {/* BOTTOM ROW: TOP COURSES + SYSTEM HEALTH + UPCOMING CLASSES */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                {/* Top Courses 6-Card Grid */}
                <div className={`xl:col-span-6 rounded-2xl p-5 ${panelCls}`}>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-sm font-extrabold">Top Courses</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('courses')}
                      className="text-[11px] font-semibold text-amber-400 hover:underline cursor-pointer"
                    >
                      View All →
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {topCourses.map((c, idx) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setActiveTab('courses');
                          void handleOpenLessonManager(c);
                        }}
                        className={`text-left rounded-xl overflow-hidden border transition-all hover:border-amber-400/60 cursor-pointer ${subPanelCls}`}
                      >
                        <div className="relative h-20 bg-slate-900 overflow-hidden">
                          {c.thumbnailUrl ? (
                            <img
                              src={c.thumbnailUrl}
                              alt={c.title}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-800 to-indigo-950 text-xs font-bold text-white p-2">
                              {c.category}
                            </div>
                          )}
                          <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-amber-500 text-slate-950 text-[10px] font-black">
                            #{idx + 1}
                          </span>
                        </div>
                        <div className="p-2.5">
                          <p className="text-xs font-bold truncate">{c.title}</p>
                          <div className="mt-1 flex items-center justify-between text-[10px]">
                            <span className={`font-mono tabular-nums ${mutedText}`}>
                              <AnimatedCounter value={c.enrolledCount || 0} durationMs={950} /> Students
                            </span>
                            <span className="text-emerald-400 font-bold">↑ {18 - idx * 2}%</span>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* System Health */}
                <div className={`xl:col-span-3 rounded-2xl p-5 flex flex-col justify-between ${panelCls}`}>
                  <h2 className="text-sm font-extrabold mb-3">System Health</h2>
                  <div className="flex items-center gap-4">
                    <div className="relative w-24 h-24 shrink-0">
                      <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                        <circle
                          cx="50"
                          cy="50"
                          r="40"
                          fill="transparent"
                          stroke={isDark ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.1)'}
                          strokeWidth="10"
                        />
                        <circle
                          cx="50"
                          cy="50"
                          r="40"
                          fill="transparent"
                          stroke="#10B981"
                          strokeWidth="10"
                          strokeLinecap="round"
                          strokeDasharray={`${0.98 * 251.2} 251.2`}
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <p className="text-lg font-extrabold font-mono tabular-nums">
                          <AnimatedCounter value={98} suffix="%" durationMs={900} />
                        </p>
                      </div>
                    </div>
                    <div className="space-y-1.5 text-xs">
                      <p className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Server <strong className="text-emerald-400">Online</strong></span>
                      </p>
                      <p className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Database <strong className="text-emerald-400">{firestoreSeeded ? 'Synced' : 'Ready'}</strong></span>
                      </p>
                      <p className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Security <strong className="text-emerald-400">Active</strong></span>
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 flex items-end gap-1 h-8">
                    {[55, 80, 62, 95, 70, 88, 76, 92, 65, 84, 96, 78].map((h, idx) => (
                      <span
                        key={idx}
                        style={{ height: `${h}%` }}
                        className="flex-1 rounded-t bg-gradient-to-t from-emerald-600 to-emerald-400 opacity-85"
                      />
                    ))}
                  </div>
                </div>

                {/* Upcoming Classes */}
                <div className={`xl:col-span-3 rounded-2xl p-5 flex flex-col justify-between ${panelCls}`}>
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h2 className="text-sm font-extrabold">Upcoming Classes</h2>
                      <button
                        type="button"
                        onClick={() => setActiveTab('live-classes')}
                        className="text-[11px] font-semibold text-sky-400 hover:underline cursor-pointer"
                      >
                        View All →
                      </button>
                    </div>
                    <div className="space-y-2.5">
                      {activeLiveClasses.slice(0, 3).map((lc) => (
                        <div
                          key={lc.id}
                          className={`p-3 rounded-xl flex items-center justify-between gap-2 ${subPanelCls}`}
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold truncate">{lc.title}</p>
                            <p className={`text-[10px] truncate ${mutedText}`}>{lc.scheduledAtLabel}</p>
                          </div>
                          <a
                            href={lc.meetingLink || '#'}
                            target="_blank"
                            rel="noreferrer"
                            className="px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-bold shrink-0"
                          >
                            Join
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= COURSE MANAGEMENT TAB ================= */}
          {activeTab === 'courses' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-lg font-extrabold">Course &amp; Curriculum Management</h1>
                  <p className={`text-xs ${mutedText}`}>
                    Create, update, publish, move to recycle bin, and edit video/reading/quiz lessons.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleOpenNewCourse}
                  className="px-4 py-2.5 bg-gradient-to-r from-amber-500 to-orange-600 text-white text-xs font-bold rounded-xl inline-flex items-center gap-1.5 shadow-lg shadow-orange-500/20 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>New Course</span>
                </button>
              </div>

              {editingCourse && (
                <form onSubmit={handleSaveCourseSubmit} className={`rounded-2xl p-6 space-y-4 ${panelCls}`}>
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold">
                      {isNewCourse ? 'Create New Course' : `Edit Course: ${editingCourse.title}`}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setEditingCourse(null)}
                      className={`text-xs hover:underline cursor-pointer ${mutedText}`}
                    >
                      Cancel
                    </button>
                  </div>

                  {courseFormError && (
                    <p className="text-xs text-rose-300 bg-rose-500/15 border border-rose-500/30 px-3 py-2 rounded-lg">
                      {courseFormError}
                    </p>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-semibold mb-1">Course Title</label>
                      <input
                        required
                        value={editingCourse.title}
                        onChange={(e) => setEditingCourse({ ...editingCourse, title: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold mb-1">Course URL Slug ID</label>
                      <input
                        disabled={!isNewCourse}
                        value={editingCourse.id}
                        onChange={(e) => setEditingCourse({ ...editingCourse, id: e.target.value })}
                        placeholder="auto-generated-from-title"
                        className={`${inputCls} font-mono disabled:opacity-60`}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold mb-1">Subtitle / Value Proposition</label>
                      <input
                        required
                        value={editingCourse.subtitle}
                        onChange={(e) => setEditingCourse({ ...editingCourse, subtitle: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold mb-1">Category Track</label>
                      <select
                        value={editingCourse.category}
                        onChange={(e) =>
                          setEditingCourse({ ...editingCourse, category: e.target.value as CourseCategory })
                        }
                        className={inputCls}
                      >
                        {COURSE_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold mb-1">Difficulty Level</label>
                      <select
                        value={editingCourse.level}
                        onChange={(e) =>
                          setEditingCourse({ ...editingCourse, level: e.target.value as CourseLevel })
                        }
                        className={inputCls}
                      >
                        {COURSE_LEVELS.map((lvl) => (
                          <option key={lvl} value={lvl}>{lvl}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold mb-1">Instructor Name</label>
                      <input
                        required
                        value={editingCourse.instructorName}
                        onChange={(e) =>
                          setEditingCourse({ ...editingCourse, instructorName: e.target.value })
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold mb-1">Duration Label</label>
                      <input
                        value={editingCourse.durationLabel || ''}
                        onChange={(e) =>
                          setEditingCourse({ ...editingCourse, durationLabel: e.target.value })
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold mb-1">Selling Price (BDT)</label>
                      <input
                        type="number"
                        min={0}
                        required
                        value={editingCourse.priceBdt}
                        onChange={(e) =>
                          setEditingCourse({ ...editingCourse, priceBdt: Number(e.target.value) })
                        }
                        className={`${inputCls} font-mono`}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold mb-1">Original Price (BDT)</label>
                      <input
                        type="number"
                        min={0}
                        value={editingCourse.originalPriceBdt || 0}
                        onChange={(e) =>
                          setEditingCourse({ ...editingCourse, originalPriceBdt: Number(e.target.value) })
                        }
                        className={`${inputCls} font-mono`}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold mb-1">Course Cover Artwork</label>
                      <select
                        value={editingCourse.thumbnailUrl || ''}
                        onChange={(e) =>
                          setEditingCourse({ ...editingCourse, thumbnailUrl: e.target.value })
                        }
                        className={inputCls}
                      >
                        {THUMBNAIL_PRESETS.map((p) => (
                          <option key={p.label} value={p.url}>{p.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-6 pt-1">
                    <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editingCourse.published}
                        onChange={(e) =>
                          setEditingCourse({ ...editingCourse, published: e.target.checked })
                        }
                        className="accent-amber-500"
                      />
                      <span>Published on Storefront</span>
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(editingCourse.featured)}
                        onChange={(e) =>
                          setEditingCourse({ ...editingCourse, featured: e.target.checked })
                        }
                        className="accent-amber-500"
                      />
                      <span>Featured Course</span>
                    </label>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={busyAction === 'save-course'}
                      className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-orange-600 text-white text-xs font-bold rounded-xl cursor-pointer"
                    >
                      {busyAction === 'save-course' ? 'Saving...' : 'Save Course'}
                    </button>
                  </div>
                </form>
              )}

              {lessonCourse && (
                <div className={`rounded-2xl p-6 space-y-5 ${panelCls}`}>
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
                    <div>
                      <p className="text-xs text-amber-400 font-semibold">Curriculum &amp; Quiz Builder</p>
                      <h2 className="text-base font-bold">{lessonCourse.title}</h2>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleStartNewLesson('video')}
                        className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Lesson</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStartNewLesson('quiz')}
                        className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <ClipboardCheck className="w-3.5 h-3.5" />
                        <span>Add Exam Quiz</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setLessonCourse(null);
                          setEditingLesson(null);
                        }}
                        className={`px-3 py-2 text-xs hover:underline cursor-pointer ${mutedText}`}
                      >
                        Close
                      </button>
                    </div>
                  </div>

                  {editingLesson && (
                    <form onSubmit={handleSaveLessonSubmit} className={`p-5 rounded-xl space-y-4 ${subPanelCls}`}>
                      <h3 className="text-sm font-bold">
                        {isNewLesson ? 'New Lesson / Quiz' : `Edit Lesson: ${editingLesson.title}`}
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                          <label className="block text-[11px] font-semibold mb-1">Module Name</label>
                          <input
                            required
                            value={editingLesson.moduleTitle}
                            onChange={(e) =>
                              setEditingLesson({ ...editingLesson, moduleTitle: e.target.value })
                            }
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold mb-1">Lesson Title</label>
                          <input
                            required
                            value={editingLesson.title}
                            onChange={(e) =>
                              setEditingLesson({ ...editingLesson, title: e.target.value })
                            }
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold mb-1">Type</label>
                          <select
                            value={editingLesson.type}
                            onChange={(e) =>
                              setEditingLesson({ ...editingLesson, type: e.target.value as LessonType })
                            }
                            className={inputCls}
                          >
                            <option value="video">Video Lesson</option>
                            <option value="reading">Reading / Study Notes</option>
                            <option value="quiz">Interactive Quiz / Exam</option>
                          </select>
                        </div>
                        <div className="flex gap-2">
                          <div className="w-24">
                            <label className="block text-[11px] font-semibold mb-1">Order</label>
                            <input
                              type="number"
                              min={1}
                              value={editingLesson.orderIndex}
                              onChange={(e) =>
                                setEditingLesson({ ...editingLesson, orderIndex: Number(e.target.value) })
                              }
                              className={`${inputCls} font-mono`}
                            />
                          </div>
                          <div className="flex-1">
                            <label className="block text-[11px] font-semibold mb-1">Duration</label>
                            <input
                              value={editingLesson.durationLabel || ''}
                              onChange={(e) =>
                                setEditingLesson({ ...editingLesson, durationLabel: e.target.value })
                              }
                              className={inputCls}
                            />
                          </div>
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-[11px] font-semibold mb-1">Study Notes (Markdown)</label>
                          <textarea
                            rows={3}
                            value={editingLesson.notesMarkdown || ''}
                            onChange={(e) =>
                              setEditingLesson({ ...editingLesson, notesMarkdown: e.target.value })
                            }
                            className={`w-full p-3 rounded-xl border text-xs ${
                              isDark ? 'bg-[#050914] border-white/15 text-white' : 'bg-white border-slate-200 text-slate-900'
                            }`}
                          />
                        </div>
                        {editingLesson.type === 'quiz' && (
                          <div className="sm:col-span-2">
                            <label className="block text-[11px] font-semibold mb-1">Quiz Questions JSON Array</label>
                            <textarea
                              rows={5}
                              value={quizJsonInput}
                              onChange={(e) => setQuizJsonInput(e.target.value)}
                              className={`w-full p-3 rounded-xl border text-xs font-mono ${
                                isDark ? 'bg-[#050914] border-white/15 text-white' : 'bg-white border-slate-200 text-slate-900'
                              }`}
                            />
                          </div>
                        )}
                      </div>
                      <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editingLesson.isFreePreview}
                          onChange={(e) =>
                            setEditingLesson({ ...editingLesson, isFreePreview: e.target.checked })
                          }
                          className="accent-amber-500"
                        />
                        <span>Free Preview Lesson (visible before enrollment)</span>
                      </label>
                      <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setEditingLesson(null)} className={`px-4 py-2 text-xs cursor-pointer ${mutedText}`}>
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={busyAction === 'save-lesson'}
                          className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-600 text-white text-xs font-bold rounded-xl cursor-pointer"
                        >
                          Save Lesson
                        </button>
                      </div>
                    </form>
                  )}

                  <div className={`divide-y rounded-xl overflow-hidden ${isDark ? 'divide-white/10 border border-white/10' : 'divide-slate-200 border border-slate-200'}`}>
                    {courseLessons.length === 0 ? (
                      <p className={`p-6 text-xs text-center ${mutedText}`}>
                        No lessons found yet. Click &ldquo;Add Lesson&rdquo; to build curriculum.
                      </p>
                    ) : (
                      courseLessons.map((lesson) => (
                        <div key={lesson.id} className="px-4 py-3 flex items-center justify-between gap-4 text-xs">
                          <div className="min-w-0">
                            <p className="font-bold truncate">#{lesson.orderIndex} · {lesson.title}</p>
                            <p className={mutedText}>
                              {lesson.moduleTitle} · {lesson.type.toUpperCase()}
                              {lesson.isFreePreview ? ' · Free Preview' : ''}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setIsNewLesson(false);
                                setEditingLesson(lesson);
                                setQuizJsonInput(JSON.stringify(lesson.quizQuestions || [], null, 2));
                              }}
                              className="px-2.5 py-1 border border-white/15 rounded-lg hover:bg-white/10 cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await onDeleteLesson(lessonCourse, lesson.id);
                                const refreshed = await onFetchLessonsForCourse(lessonCourse.id);
                                setCourseLessons(refreshed);
                                notify(`Deleted lesson "${lesson.title}".`);
                              }}
                              className="px-2.5 py-1 border border-rose-500/30 text-rose-400 rounded-lg hover:bg-rose-500/15 cursor-pointer"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              <div className={`rounded-2xl overflow-hidden ${panelCls}`}>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className={isDark ? 'bg-white/[0.04] text-slate-400 border-b border-white/10' : 'bg-slate-50 text-slate-500 border-b border-slate-200'}>
                      <tr>
                        <th className="px-5 py-3 font-semibold">Course</th>
                        <th className="px-5 py-3 font-semibold">Track</th>
                        <th className="px-5 py-3 font-semibold text-right">Price</th>
                        <th className="px-5 py-3 font-semibold">Status</th>
                        <th className="px-5 py-3 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className={isDark ? 'divide-y divide-white/10' : 'divide-y divide-slate-100'}>
                      {filteredCourses.map((course) => (
                        <tr key={course.id} className={isDark ? 'hover:bg-white/[0.03]' : 'hover:bg-slate-50'}>
                          <td className="px-5 py-3.5">
                            <p className="font-bold">{course.title}</p>
                            <p className={mutedText}>{course.instructorName}</p>
                          </td>
                          <td className="px-5 py-3.5">{course.category}</td>
                          <td className="px-5 py-3.5 text-right font-mono tabular-nums font-bold">
                            {formatBdt(course.priceBdt)}
                          </td>
                          <td className="px-5 py-3.5">
                            <button
                              type="button"
                              onClick={async () => {
                                await onSaveCourse({ ...course, published: !course.published }, false);
                                notify(`${course.title} is now ${!course.published ? 'Published' : 'Draft'}.`);
                              }}
                              className={`px-2.5 py-1 rounded-full font-bold cursor-pointer ${
                                course.published
                                  ? 'bg-emerald-500/15 text-emerald-400'
                                  : 'bg-amber-500/15 text-amber-400'
                              }`}
                            >
                              {course.published ? 'Published' : 'Draft'}
                            </button>
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleOpenLessonManager(course)}
                                className="px-2.5 py-1.5 rounded-lg bg-sky-500/15 text-sky-400 hover:bg-sky-500/25 font-semibold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Layers className="w-3.5 h-3.5" />
                                <span>Lessons</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setIsNewCourse(false);
                                  setEditingCourse(course);
                                  setCourseFormError(null);
                                }}
                                aria-label={`Edit ${course.title}`}
                                className="p-1.5 rounded-lg border border-white/15 hover:bg-white/10 cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  await onSaveCourse({ ...course, trashed: true, published: false }, false);
                                  notify(`Moved "${course.title}" to Trash / Recycle Bin.`);
                                }}
                                aria-label={`Move ${course.title} to Trash`}
                                className="p-1.5 rounded-lg border border-rose-500/30 text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ================= STUDENT MANAGEMENT TAB ================= */}
          {activeTab === 'students' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-lg font-extrabold">Student Management &amp; Enrollments</h1>
                  <p className={`text-xs ${mutedText}`}>
                    Grant direct seat access, inspect completion progress, suspend/activate accounts, and export CSV.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGrantForm((p) => !p)}
                  className="px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-xs font-bold rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{showGrantForm ? 'Hide Enrollment Form' : 'Grant Student Seat'}</span>
                </button>
              </div>

              {showGrantForm && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const chosenCourse = activeCourses.find((c) => c.id === grantForm.courseId);
                    if (!chosenCourse) return;
                    setBusyAction('grant-enr');
                    try {
                      await onGrantEnrollment({
                        studentUid: grantForm.studentUid,
                        studentName: grantForm.studentName,
                        studentEmail: grantForm.studentEmail,
                        course: chosenCourse,
                        amountPaidBdt: grantForm.amountPaidBdt,
                      });
                      setGrantForm({
                        studentUid: '',
                        studentName: '',
                        studentEmail: '',
                        courseId: activeCourses[0]?.id || '',
                        amountPaidBdt: 0,
                      });
                      notify('Manual student enrollment granted.');
                    } finally {
                      setBusyAction(null);
                    }
                  }}
                  className={`rounded-2xl p-6 space-y-4 ${panelCls}`}
                >
                  <h2 className="text-sm font-bold">Manually Grant Course Access</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                    <input
                      required
                      placeholder="Student UID"
                      value={grantForm.studentUid}
                      onChange={(e) => setGrantForm({ ...grantForm, studentUid: e.target.value })}
                      className={`${inputCls} font-mono`}
                    />
                    <input
                      required
                      placeholder="Student Name"
                      value={grantForm.studentName}
                      onChange={(e) => setGrantForm({ ...grantForm, studentName: e.target.value })}
                      className={inputCls}
                    />
                    <input
                      required
                      type="email"
                      placeholder="Student Email"
                      value={grantForm.studentEmail}
                      onChange={(e) => setGrantForm({ ...grantForm, studentEmail: e.target.value })}
                      className={inputCls}
                    />
                    <select
                      value={grantForm.courseId}
                      onChange={(e) => setGrantForm({ ...grantForm, courseId: e.target.value })}
                      className={inputCls}
                    >
                      {activeCourses.map((c) => (
                        <option key={c.id} value={c.id}>{c.title}</option>
                      ))}
                    </select>
                    <button
                      type="submit"
                      disabled={busyAction === 'grant-enr'}
                      className="h-10 px-4 bg-gradient-to-r from-amber-500 to-orange-600 text-white text-xs font-bold rounded-xl cursor-pointer"
                    >
                      Grant Access
                    </button>
                  </div>
                </form>
              )}

              <div className={`rounded-2xl overflow-hidden ${panelCls}`}>
                <div className="px-5 py-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
                  <input
                    type="search"
                    value={enrollmentSearch}
                    onChange={(e) => setEnrollmentSearch(e.target.value)}
                    placeholder="Filter students by name, email, or course..."
                    className={`${inputCls} sm:w-72`}
                  />
                  <button
                    type="button"
                    onClick={handleExportEnrollmentsCsv}
                    className="px-3.5 py-2 border border-white/15 hover:bg-white/10 text-xs font-semibold rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download CSV</span>
                  </button>
                </div>

                {filteredEnrollments.length === 0 ? (
                  <div className={`p-10 text-center text-xs ${mutedText}`}>
                    No recorded enrollments matching filter yet. Click &ldquo;Grant Student Seat&rdquo; or have a student enroll on the storefront.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className={isDark ? 'bg-white/[0.04] text-slate-400 border-b border-white/10' : 'bg-slate-50 text-slate-500 border-b border-slate-200'}>
                        <tr>
                          <th className="px-5 py-3 font-semibold">Student</th>
                          <th className="px-5 py-3 font-semibold">Course</th>
                          <th className="px-5 py-3 font-semibold text-right">Paid</th>
                          <th className="px-5 py-3 font-semibold text-right">Progress</th>
                          <th className="px-5 py-3 font-semibold">Status</th>
                        </tr>
                      </thead>
                      <tbody className={isDark ? 'divide-y divide-white/10' : 'divide-y divide-slate-100'}>
                        {filteredEnrollments.map((enr) => {
                          const enrDocId = enr.id || `${enr.studentUid}_${enr.courseId}`;
                          return (
                            <tr key={enrDocId} className={isDark ? 'hover:bg-white/[0.03]' : 'hover:bg-slate-50'}>
                              <td className="px-5 py-3">
                                <p className="font-bold">{enr.studentName}</p>
                                <p className={mutedText}>{enr.studentEmail}</p>
                              </td>
                              <td className="px-5 py-3">{enr.courseTitle}</td>
                              <td className="px-5 py-3 text-right font-mono tabular-nums">
                                {formatBdt(enr.amountPaidBdt)}
                              </td>
                              <td className="px-5 py-3 text-right font-mono tabular-nums">
                                {enr.progressPercent}%
                              </td>
                              <td className="px-5 py-3">
                                <select
                                  aria-label={`Enrollment status for ${enr.studentName}`}
                                  value={enr.status}
                                  onChange={async (e) => {
                                    await onUpdateEnrollmentStatus(enrDocId, e.target.value as EnrollmentStatus);
                                    notify(`Updated status for ${enr.studentName}.`);
                                  }}
                                  className={inputCls}
                                >
                                  <option value="active">Active</option>
                                  <option value="completed">Completed</option>
                                  <option value="suspended">Suspended</option>
                                </select>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================= TEACHER MANAGEMENT TAB ================= */}
          {activeTab === 'teachers' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-lg font-extrabold">Teacher &amp; Faculty Management</h1>
                  <p className={`text-xs ${mutedText}`}>
                    Manage Alom&apos;s English Center instructors, specialties, ratings, and student counts.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsNewTeacher(true);
                    setEditingTeacher({
                      id: `t-${Date.now()}`,
                      name: '',
                      title: 'Senior English Mentor',
                      specialty: 'IELTS',
                      studentsCount: 250,
                      rating: 4.9,
                      active: true,
                      imageUrl: THUMBNAIL_PRESETS[0].url,
                    });
                  }}
                  className="px-4 py-2.5 bg-gradient-to-r from-purple-500 to-indigo-600 text-white text-xs font-bold rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Teacher</span>
                </button>
              </div>

              {editingTeacher && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const nextTeachers = isNewTeacher
                      ? [...teachersList, editingTeacher]
                      : teachersList.map((t) => (t.id === editingTeacher.id ? editingTeacher : t));
                    await onSaveSiteSettings({ ...siteSettings, teachers: nextTeachers });
                    setEditingTeacher(null);
                    notify(`Saved teacher profile "${editingTeacher.name}".`);
                  }}
                  className={`rounded-2xl p-6 space-y-4 ${panelCls}`}
                >
                  <h2 className="text-sm font-bold">{isNewTeacher ? 'Add New Instructor' : `Edit ${editingTeacher.name}`}</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <input
                      required
                      placeholder="Full Name"
                      value={editingTeacher.name}
                      onChange={(e) => setEditingTeacher({ ...editingTeacher, name: e.target.value })}
                      className={inputCls}
                    />
                    <input
                      required
                      placeholder="Title / Credentials"
                      value={editingTeacher.title}
                      onChange={(e) => setEditingTeacher({ ...editingTeacher, title: e.target.value })}
                      className={inputCls}
                    />
                    <select
                      value={editingTeacher.specialty}
                      onChange={(e) =>
                        setEditingTeacher({ ...editingTeacher, specialty: e.target.value as CourseCategory })
                      }
                      className={inputCls}
                    >
                      {COURSE_CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min={0}
                      placeholder="Students Taught"
                      value={editingTeacher.studentsCount}
                      onChange={(e) =>
                        setEditingTeacher({ ...editingTeacher, studentsCount: Number(e.target.value) })
                      }
                      className={`${inputCls} font-mono`}
                    />
                    <input
                      type="number"
                      step="0.1"
                      min={1}
                      max={5}
                      placeholder="Rating (e.g. 4.9)"
                      value={editingTeacher.rating}
                      onChange={(e) =>
                        setEditingTeacher({ ...editingTeacher, rating: Number(e.target.value) })
                      }
                      className={`${inputCls} font-mono`}
                    />
                    <select
                      value={editingTeacher.imageUrl}
                      onChange={(e) =>
                        setEditingTeacher({ ...editingTeacher, imageUrl: e.target.value })
                      }
                      className={inputCls}
                    >
                      {THUMBNAIL_PRESETS.filter((p) => p.url).map((p) => (
                        <option key={p.url} value={p.url}>{p.label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex justify-end gap-2">
                    <button type="button" onClick={() => setEditingTeacher(null)} className={`px-4 py-2 text-xs cursor-pointer ${mutedText}`}>
                      Cancel
                    </button>
                    <button type="submit" className="px-4 py-2 bg-purple-600 text-white text-xs font-bold rounded-xl cursor-pointer">
                      Save Teacher
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {teachersList.map((t) => (
                  <div key={t.id} className={`rounded-2xl overflow-hidden flex flex-col justify-between ${panelCls}`}>
                    <div>
                      <div className="h-36 bg-slate-900 overflow-hidden relative">
                        <img
                          src={t.imageUrl}
                          alt={t.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-black/70 text-amber-300 text-[10px] font-bold">
                          ★ {t.rating}
                        </span>
                      </div>
                      <div className="p-4">
                        <p className="text-sm font-extrabold">{t.name}</p>
                        <p className={`text-[11px] mt-0.5 ${mutedText}`}>{t.title}</p>
                        <div className="mt-3 flex items-center justify-between text-[11px]">
                          <span className="px-2 py-0.5 rounded bg-purple-500/15 text-purple-300 font-semibold">
                            {t.specialty}
                          </span>
                          <span className="font-mono tabular-nums font-bold">
                            <AnimatedCounter value={t.studentsCount} durationMs={850} /> students
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="px-4 py-3 border-t border-white/10 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setIsNewTeacher(false);
                          setEditingTeacher(t);
                        }}
                        className="px-2.5 py-1 rounded-lg border border-white/15 text-xs hover:bg-white/10 cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          const next = teachersList.filter((x) => x.id !== t.id);
                          await onSaveSiteSettings({ ...siteSettings, teachers: next });
                          notify(`Removed teacher "${t.name}".`);
                        }}
                        className="px-2.5 py-1 rounded-lg border border-rose-500/30 text-rose-400 text-xs hover:bg-rose-500/15 cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= LIVE CLASS MANAGEMENT TAB ================= */}
          {activeTab === 'live-classes' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-lg font-extrabold">Live Class Schedule Management</h1>
                  <p className={`text-xs ${mutedText}`}>
                    Schedule live interactive English sessions, update meeting URLs, or move sessions to Trash.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsNewLive(true);
                    setEditingLive({
                      id: `live-${Date.now()}`,
                      title: '',
                      track: 'IELTS',
                      instructorName: 'Alomgir Hossain',
                      scheduledAtLabel: 'Friday · 8:00 PM BST',
                      durationMinutes: 60,
                      meetingLink: 'https://meet.google.com',
                      seatsTotal: 150,
                      seatsBooked: 0,
                      published: true,
                      trashed: false,
                    });
                  }}
                  className="px-4 py-2.5 bg-gradient-to-r from-amber-500 to-orange-600 text-white text-xs font-bold rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Schedule Live Class</span>
                </button>
              </div>

              {editingLive && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await onSaveLiveClass(
                      {
                        ...editingLive,
                        id: isNewLive
                          ? sanitizeSlug(editingLive.title) || editingLive.id
                          : editingLive.id,
                      },
                      isNewLive
                    );
                    setEditingLive(null);
                    notify('Live class schedule saved.');
                  }}
                  className={`rounded-2xl p-6 space-y-4 ${panelCls}`}
                >
                  <h2 className="text-sm font-bold">
                    {isNewLive ? 'Schedule New Live Class' : 'Edit Live Class'}
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      required
                      placeholder="Session Title"
                      value={editingLive.title}
                      onChange={(e) => setEditingLive({ ...editingLive, title: e.target.value })}
                      className={inputCls}
                    />
                    <input
                      required
                      placeholder="Track (e.g. IELTS)"
                      value={editingLive.track}
                      onChange={(e) => setEditingLive({ ...editingLive, track: e.target.value })}
                      className={inputCls}
                    />
                    <input
                      required
                      placeholder="Instructor Name"
                      value={editingLive.instructorName}
                      onChange={(e) =>
                        setEditingLive({ ...editingLive, instructorName: e.target.value })
                      }
                      className={inputCls}
                    />
                    <input
                      required
                      placeholder="Date & Time Label"
                      value={editingLive.scheduledAtLabel}
                      onChange={(e) =>
                        setEditingLive({ ...editingLive, scheduledAtLabel: e.target.value })
                      }
                      className={inputCls}
                    />
                    <input
                      placeholder="Meeting URL"
                      value={editingLive.meetingLink || ''}
                      onChange={(e) =>
                        setEditingLive({ ...editingLive, meetingLink: e.target.value })
                      }
                      className={inputCls}
                    />
                    <input
                      type="number"
                      min={10}
                      placeholder="Duration (mins)"
                      value={editingLive.durationMinutes}
                      onChange={(e) =>
                        setEditingLive({ ...editingLive, durationMinutes: Number(e.target.value) })
                      }
                      className={`${inputCls} font-mono`}
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button type="button" onClick={() => setEditingLive(null)} className={`px-4 py-2 text-xs cursor-pointer ${mutedText}`}>
                      Cancel
                    </button>
                    <button type="submit" className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-600 text-white text-xs font-bold rounded-xl cursor-pointer">
                      Save Session
                    </button>
                  </div>
                </form>
              )}

              <div className={`rounded-2xl divide-y ${isDark ? 'divide-white/10' : 'divide-slate-100'} ${panelCls}`}>
                {activeLiveClasses.map((lc) => (
                  <div key={lc.id} className="px-5 py-4 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-bold">{lc.title}</p>
                      <p className={`text-xs ${mutedText}`}>
                        {lc.track} · {lc.instructorName} · {lc.scheduledAtLabel}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setIsNewLive(false);
                          setEditingLive(lc);
                        }}
                        className="px-3 py-1.5 border border-white/15 text-xs rounded-xl hover:bg-white/10 cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await onSaveLiveClass({ ...lc, trashed: true, published: false }, false);
                          notify(`Moved live class "${lc.title}" to Trash.`);
                        }}
                        className="px-3 py-1.5 border border-rose-500/30 text-rose-400 text-xs rounded-xl hover:bg-rose-500/15 cursor-pointer"
                      >
                        Trash
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= EXAMINATION / QUIZZES TAB ================= */}
          {activeTab === 'exams' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-lg font-extrabold">Examination &amp; Diagnostic Quiz Center</h1>
                <p className={`text-xs ${mutedText}`}>
                  Inspect all exam/quiz modules across courses and launch the Curriculum Quiz Builder directly.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {activeCourses.map((c) => {
                  const quizzes = (c.syllabusSummary || []).filter((s) => s.type === 'quiz');
                  return (
                    <div key={c.id} className={`rounded-2xl p-5 flex flex-col justify-between ${panelCls}`}>
                      <div>
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-400 text-[10px] font-bold">
                          {c.category}
                        </span>
                        <h3 className="mt-2.5 text-sm font-extrabold">{c.title}</h3>
                        <p className={`mt-1 text-xs ${mutedText}`}>
                          {quizzes.length} Diagnostic Exam{quizzes.length === 1 ? '' : 's'}
                        </p>
                        <ul className="mt-3 space-y-1.5 text-xs">
                          {quizzes.map((q) => (
                            <li key={q.id} className={`p-2 rounded-lg ${subPanelCls}`}>
                              {q.title}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('courses');
                          void handleOpenLessonManager(c);
                        }}
                        className="mt-4 w-full py-2 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <ClipboardCheck className="w-3.5 h-3.5" />
                        <span>Manage Exam Quizzes</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ================= PAYMENT & COUPON MANAGEMENT TAB ================= */}
          {activeTab === 'payments' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-lg font-extrabold">Payment Management &amp; Promo Discounts</h1>
                <p className={`text-xs ${mutedText}`}>
                  Track revenue by course category and create/toggle coupon codes used at checkout.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className={`rounded-2xl p-5 ${panelCls}`}>
                  <p className={`text-xs ${mutedText}`}>Recorded Revenue</p>
                  <p className="mt-2 text-2xl font-extrabold font-mono tabular-nums text-amber-400">
                    <AnimatedCounter value={kpiMetrics.totalRevenue} prefix="৳" />
                  </p>
                </div>
                <div className={`rounded-2xl p-5 ${panelCls}`}>
                  <p className={`text-xs ${mutedText}`}>Active Coupons</p>
                  <p className="mt-2 text-2xl font-extrabold font-mono tabular-nums text-emerald-400">
                    <AnimatedCounter value={coupons.filter((c) => c.active).length} />
                  </p>
                </div>
                <div className={`rounded-2xl p-5 ${panelCls}`}>
                  <p className={`text-xs ${mutedText}`}>Avg Course Progress</p>
                  <p className="mt-2 text-2xl font-extrabold font-mono tabular-nums text-sky-400">
                    <AnimatedCounter value={analytics.avgProgressPercent} suffix="%" />
                  </p>
                </div>
              </div>

              <div className={`rounded-2xl p-6 space-y-4 ${panelCls}`}>
                <h2 className="text-sm font-bold">Promo Discount Codes</h2>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!newCoupon.code.trim()) return;
                    await onSaveCoupon(
                      {
                        code: newCoupon.code.trim().toUpperCase(),
                        discountPercent: Number(newCoupon.discountPercent),
                        description: newCoupon.description,
                        active: true,
                        usageCount: 0,
                      },
                      true
                    );
                    setNewCoupon({ code: '', discountPercent: 20, description: '' });
                    notify('Promo code created.');
                  }}
                  className="grid grid-cols-1 sm:grid-cols-4 gap-3"
                >
                  <input
                    required
                    placeholder="CODE (e.g. ALOM30)"
                    value={newCoupon.code}
                    onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })}
                    className={`${inputCls} font-mono uppercase`}
                  />
                  <input
                    type="number"
                    min={1}
                    max={100}
                    required
                    value={newCoupon.discountPercent}
                    onChange={(e) => setNewCoupon({ ...newCoupon, discountPercent: Number(e.target.value) })}
                    className={`${inputCls} font-mono`}
                  />
                  <input
                    placeholder="Short description"
                    value={newCoupon.description}
                    onChange={(e) => setNewCoupon({ ...newCoupon, description: e.target.value })}
                    className={inputCls}
                  />
                  <button
                    type="submit"
                    className="h-10 px-4 bg-gradient-to-r from-amber-500 to-orange-600 text-white text-xs font-bold rounded-xl inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Tag className="w-3.5 h-3.5" />
                    <span>Add Promo</span>
                  </button>
                </form>

                <div className={`divide-y rounded-xl ${isDark ? 'divide-white/10 border border-white/10' : 'divide-slate-200 border border-slate-200'}`}>
                  {coupons.map((cp) => (
                    <div key={cp.code} className="px-4 py-3 flex items-center justify-between gap-4 text-xs">
                      <div>
                        <span className="font-mono font-bold text-amber-400">{cp.code}</span>
                        <span className={`ml-2 ${mutedText}`}>
                          {cp.discountPercent}% off · {cp.description || 'Active promo'}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={async () => {
                            await onSaveCoupon({ ...cp, active: !cp.active }, false);
                          }}
                          className={`font-bold cursor-pointer ${cp.active ? 'text-emerald-400' : mutedText}`}
                        >
                          {cp.active ? 'Active' : 'Paused'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteCoupon(cp.code)}
                          className="text-rose-400 hover:underline cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================= WEBSITE MANAGEMENT (FULL HOME CMS) ================= */}
          {activeTab === 'website' && (
            <AdminWebsiteCmsTab
              mode="website"
              isDark={isDark}
              siteSettings={siteSettings}
              onSaveSiteSettings={onSaveSiteSettings}
              onNotify={notify}
            />
          )}

          {/* ================= COLOR MANAGEMENT STUDIO ================= */}
          {activeTab === 'colors' && (
            <AdminWebsiteCmsTab
              mode="colors"
              isDark={isDark}
              siteSettings={siteSettings}
              onSaveSiteSettings={onSaveSiteSettings}
              onNotify={notify}
            />
          )}

          {/* ================= SECURITY & ROLE PANELS TAB (SINGLE SUPER ADMIN) ================= */}
          {activeTab === 'admins' && (
            <div className="space-y-6">
              {/* Single Super Admin Enforcement Card */}
              <div className={`rounded-2xl p-6 space-y-4 ${panelCls}`}>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="px-2.5 py-1 rounded-md bg-amber-500/15 border border-amber-400/30 text-amber-300 text-[11px] font-bold">
                      Single Super Admin Mode Enforced
                    </span>
                    <h1 className="mt-2 text-lg font-extrabold">
                      Primary System Administrator &amp; Role Portals
                    </h1>
                    <p className={`text-xs mt-1 ${mutedText}`}>
                      Only one Super Admin controls the entire academy:{' '}
                      <span className="font-mono text-amber-400 font-semibold">{SUPER_ADMIN_EMAIL}</span>
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenPortal('branch-manager')}
                      className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold cursor-pointer"
                    >
                      Open Branch Manager Panel
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenPortal('my-learning')}
                      className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                    >
                      Open Student Panel
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenPortal('guardian')}
                      className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold cursor-pointer"
                    >
                      Open Guardian Panel
                    </button>
                  </div>
                </div>
              </div>

              {/* Branch Managers CRUD */}
              <div className={`rounded-2xl p-6 space-y-4 ${panelCls}`}>
                <div>
                  <h2 className="text-base font-extrabold">
                    Branch Manager Accounts ({branchManagers.length})
                  </h2>
                  <p className={`text-xs mt-0.5 ${mutedText}`}>
                    Assign branch managers by email and campus so they can manage offline admissions, attendance, schedules, and notices.
                  </p>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!newBmForm.email.trim() || !newBmForm.name.trim()) return;
                    await onSaveBranchManager(
                      {
                        id: `bm-${sanitizeSlug(newBmForm.branchName)}-${Date.now()}`,
                        name: newBmForm.name.trim(),
                        email: newBmForm.email.trim().toLowerCase(),
                        phone: newBmForm.phone.trim(),
                        branchName: newBmForm.branchName,
                        active: true,
                      },
                      true
                    );
                    setNewBmForm({ name: '', email: '', phone: '', branchName: 'Uttara Campus' });
                    notify('Assigned Branch Manager account.');
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
                >
                  <input
                    required
                    placeholder="Manager Full Name"
                    value={newBmForm.name}
                    onChange={(e) => setNewBmForm({ ...newBmForm, name: e.target.value })}
                    className={inputCls}
                  />
                  <input
                    required
                    type="email"
                    placeholder="Manager Google Email"
                    value={newBmForm.email}
                    onChange={(e) => setNewBmForm({ ...newBmForm, email: e.target.value })}
                    className={inputCls}
                  />
                  <input
                    placeholder="Phone (+880...)"
                    value={newBmForm.phone}
                    onChange={(e) => setNewBmForm({ ...newBmForm, phone: e.target.value })}
                    className={inputCls}
                  />
                  <select
                    value={newBmForm.branchName}
                    onChange={(e) => setNewBmForm({ ...newBmForm, branchName: e.target.value })}
                    className={inputCls}
                  >
                    {(siteSettings.campuses || SEED_SITE_SETTINGS.campuses!).map((c) => (
                      <option key={c.id} value={c.nameEn}>
                        {c.nameEn}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="h-10 px-4 bg-gradient-to-r from-amber-500 to-orange-600 text-white text-xs font-bold rounded-xl cursor-pointer"
                  >
                    Assign Manager
                  </button>
                </form>

                <div className={`divide-y rounded-xl ${isDark ? 'divide-white/10 border border-white/10' : 'divide-slate-200 border border-slate-200'}`}>
                  {branchManagers.map((bm) => (
                    <div
                      key={bm.id}
                      className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <p className="font-bold">
                          {bm.name}{' '}
                          <span className="text-amber-400 font-semibold ml-1">· {bm.branchName}</span>
                        </p>
                        <p className={`font-mono ${mutedText}`}>
                          {bm.email} {bm.phone ? `· ${bm.phone}` : ''}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={async () => {
                            await onSaveBranchManager({ ...bm, active: !bm.active }, false);
                            notify(`Updated active state for ${bm.name}.`);
                          }}
                          className={`font-bold cursor-pointer ${
                            bm.active ? 'text-emerald-400' : mutedText
                          }`}
                        >
                          {bm.active ? 'Active' : 'Paused'}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await onDeleteBranchManager(bm.id);
                            notify(`Removed manager ${bm.name}.`);
                          }}
                          className="text-rose-400 hover:underline cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Guardian Student Links & Reports CRUD */}
              <div className={`rounded-2xl p-6 space-y-4 ${panelCls}`}>
                <div>
                  <h2 className="text-base font-extrabold">
                    Guardian Links &amp; Student Progress Reports ({guardianReports.length})
                  </h2>
                  <p className={`text-xs mt-0.5 ${mutedText}`}>
                    Link parent/guardian emails to student progress, attendance %, quiz average, fee status, and mentor notes.
                  </p>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!newGuardianForm.guardianEmail.trim() || !newGuardianForm.studentName.trim()) return;
                    await onSaveGuardianReport(
                      {
                        id: `gr-${sanitizeSlug(newGuardianForm.studentName)}-${Date.now()}`,
                        guardianEmail: newGuardianForm.guardianEmail.trim().toLowerCase(),
                        guardianName: newGuardianForm.guardianName.trim() || 'Guardian',
                        relation: newGuardianForm.relation.trim() || 'Parent',
                        studentName: newGuardianForm.studentName.trim(),
                        studentEmail: newGuardianForm.studentEmail.trim().toLowerCase(),
                        branchName: newGuardianForm.branchName,
                        courseTitle: newGuardianForm.courseTitle,
                        progressPercent: Number(newGuardianForm.progressPercent),
                        attendancePercent: Number(newGuardianForm.attendancePercent),
                        quizScoreAvg: Number(newGuardianForm.quizScoreAvg),
                        feeStatus: newGuardianForm.feeStatus,
                        mentorFeedback: newGuardianForm.mentorFeedback.trim(),
                        active: true,
                      },
                      true
                    );
                    setNewGuardianForm((prev) => ({
                      ...prev,
                      guardianEmail: '',
                      guardianName: '',
                      studentName: '',
                      studentEmail: '',
                      mentorFeedback: '',
                    }));
                    notify('Guardian student progress report saved.');
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
                >
                  <input
                    required
                    type="email"
                    placeholder="Guardian Email"
                    value={newGuardianForm.guardianEmail}
                    onChange={(e) =>
                      setNewGuardianForm({ ...newGuardianForm, guardianEmail: e.target.value })
                    }
                    className={inputCls}
                  />
                  <input
                    required
                    placeholder="Guardian Name"
                    value={newGuardianForm.guardianName}
                    onChange={(e) =>
                      setNewGuardianForm({ ...newGuardianForm, guardianName: e.target.value })
                    }
                    className={inputCls}
                  />
                  <input
                    required
                    placeholder="Student Name"
                    value={newGuardianForm.studentName}
                    onChange={(e) =>
                      setNewGuardianForm({ ...newGuardianForm, studentName: e.target.value })
                    }
                    className={inputCls}
                  />
                  <input
                    required
                    type="email"
                    placeholder="Student Email"
                    value={newGuardianForm.studentEmail}
                    onChange={(e) =>
                      setNewGuardianForm({ ...newGuardianForm, studentEmail: e.target.value })
                    }
                    className={inputCls}
                  />
                  <select
                    value={newGuardianForm.courseTitle}
                    onChange={(e) =>
                      setNewGuardianForm({ ...newGuardianForm, courseTitle: e.target.value })
                    }
                    className={inputCls}
                  >
                    {activeCourses.map((c) => (
                      <option key={c.id} value={c.title}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                  <select
                    value={newGuardianForm.feeStatus}
                    onChange={(e) =>
                      setNewGuardianForm({
                        ...newGuardianForm,
                        feeStatus: e.target.value as GuardianFeeStatus,
                      })
                    }
                    className={inputCls}
                  >
                    <option value="Paid">Fee: Paid</option>
                    <option value="Due">Fee: Due</option>
                    <option value="Scholarship">Fee: Scholarship</option>
                  </select>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    placeholder="Attendance %"
                    value={newGuardianForm.attendancePercent}
                    onChange={(e) =>
                      setNewGuardianForm({
                        ...newGuardianForm,
                        attendancePercent: Number(e.target.value),
                      })
                    }
                    className={`${inputCls} font-mono`}
                  />
                  <button
                    type="submit"
                    className="h-10 px-4 bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-xs font-bold rounded-xl cursor-pointer"
                  >
                    Link Guardian Report
                  </button>
                </form>

                <div className={`divide-y rounded-xl ${isDark ? 'divide-white/10 border border-white/10' : 'divide-slate-200 border border-slate-200'}`}>
                  {guardianReports.map((rep) => (
                    <div
                      key={rep.id}
                      className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <p className="font-bold">
                          {rep.studentName} ·{' '}
                          <span className="text-emerald-400">{rep.courseTitle}</span>
                        </p>
                        <p className={`font-mono ${mutedText}`}>
                          Guardian: {rep.guardianName} ({rep.guardianEmail}) · Progress {rep.progressPercent}% · Attendance {rep.attendancePercent}% · {rep.feeStatus}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await onDeleteGuardianReport(rep.id);
                          notify(`Deleted guardian report for ${rep.studentName}.`);
                        }}
                        className="text-rose-400 hover:underline cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================= TRASH / RECYCLE BIN TAB ================= */}
          {activeTab === 'trash' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-lg font-extrabold">Trash / Recycle Bin</h1>
                <p className={`text-xs ${mutedText}`}>
                  Restore soft-deleted courses and live classes back to active catalog, or delete permanently from Firestore.
                </p>
              </div>

              <div className={`rounded-2xl p-6 space-y-4 ${panelCls}`}>
                <h2 className="text-sm font-bold">Trashed Courses ({trashedCourses.length})</h2>
                {trashedCourses.length === 0 ? (
                  <p className={`text-xs ${mutedText}`}>No courses in Trash.</p>
                ) : (
                  <div className="space-y-2.5">
                    {trashedCourses.map((c) => (
                      <div key={c.id} className={`p-3.5 rounded-xl flex items-center justify-between gap-4 text-xs ${subPanelCls}`}>
                        <div>
                          <p className="font-bold">{c.title}</p>
                          <p className={mutedText}>{c.category} · {c.instructorName}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={async () => {
                              await onSaveCourse({ ...c, trashed: false }, false);
                              notify(`Restored "${c.title}".`);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <ArchiveRestore className="w-3.5 h-3.5" />
                            <span>Restore</span>
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await onDeleteCourse(c.id);
                              notify(`Permanently deleted "${c.title}".`);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold cursor-pointer"
                          >
                            Delete Forever
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className={`rounded-2xl p-6 space-y-4 ${panelCls}`}>
                <h2 className="text-sm font-bold">Trashed Live Classes ({trashedLiveClasses.length})</h2>
                {trashedLiveClasses.length === 0 ? (
                  <p className={`text-xs ${mutedText}`}>No live classes in Trash.</p>
                ) : (
                  <div className="space-y-2.5">
                    {trashedLiveClasses.map((lc) => (
                      <div key={lc.id} className={`p-3.5 rounded-xl flex items-center justify-between gap-4 text-xs ${subPanelCls}`}>
                        <div>
                          <p className="font-bold">{lc.title}</p>
                          <p className={mutedText}>{lc.track} · {lc.scheduledAtLabel}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={async () => {
                              await onSaveLiveClass({ ...lc, trashed: false }, false);
                              notify(`Restored "${lc.title}".`);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <ArchiveRestore className="w-3.5 h-3.5" />
                            <span>Restore</span>
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await onDeleteLiveClass(lc.id);
                              notify(`Permanently deleted "${lc.title}".`);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold cursor-pointer"
                          >
                            Delete Forever
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================= SETTINGS TAB ================= */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await onSaveSiteSettings({
                    ...siteSettings,
                    brandName: brandDraft.brandName,
                    hotline: brandDraft.hotline,
                    supportEmail: brandDraft.supportEmail,
                    featuredCouponCode: brandDraft.featuredCouponCode,
                  });
                  notify('Brand contact & coupon settings updated!');
                }}
                className={`rounded-2xl p-6 space-y-5 ${panelCls}`}
              >
                <h1 className="text-base font-extrabold">Global Academy Settings</h1>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-semibold mb-1">Academy Brand Name</label>
                    <input
                      value={brandDraft.brandName}
                      onChange={(e) => setBrandDraft({ ...brandDraft, brandName: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold mb-1">Helpline Number</label>
                    <input
                      value={brandDraft.hotline}
                      onChange={(e) => setBrandDraft({ ...brandDraft, hotline: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold mb-1">Support Email</label>
                    <input
                      type="email"
                      value={brandDraft.supportEmail}
                      onChange={(e) => setBrandDraft({ ...brandDraft, supportEmail: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold mb-1">Featured Promo Code</label>
                    <input
                      value={brandDraft.featuredCouponCode}
                      onChange={(e) =>
                        setBrandDraft({ ...brandDraft, featuredCouponCode: e.target.value.toUpperCase() })
                      }
                      className={`${inputCls} font-mono uppercase`}
                    />
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    disabled={busyAction === 'seed-force'}
                    onClick={async () => {
                      setBusyAction('seed-force');
                      try {
                        await onSeedDatabase();
                        notify('Synced all seed courses, lessons, live classes, and settings to Firestore.');
                      } finally {
                        setBusyAction(null);
                      }
                    }}
                    className="px-4 py-2 rounded-xl border border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Database className="w-3.5 h-3.5" />
                    <span>{busyAction === 'seed-force' ? 'Syncing...' : 'Sync Default Catalog to Firestore'}</span>
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-orange-600 text-white text-xs font-bold rounded-xl cursor-pointer"
                  >
                    Save Global Settings
                  </button>
                </div>
              </form>
            </div>
          )}
        </main>

        {/* BOTTOM STATUS BAR matching screenshot */}
        <footer className={`px-6 py-3 border-t text-[11px] flex flex-wrap items-center justify-between gap-2 ${
          isDark ? 'bg-[#060A17] border-white/10 text-slate-400' : 'bg-white border-slate-200 text-slate-500'
        }`}>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-emerald-400 font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              System Online
            </span>
            <span>|</span>
            <span>Version: v1.0.0</span>
          </div>
          <span>Powered by AEC — ALOMS English Center</span>
        </footer>
      </div>
    </div>
  );
}
