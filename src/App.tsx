import { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { Search } from 'lucide-react';
import {
  auth,
  signInWithGoogle,
  signOutUser,
  testConnection,
} from './lib/firebase';
import {
  checkIsAdminUser,
  checkIsBranchManager,
  deleteBranchManagerAdmin,
  deleteBranchRecord,
  deleteCouponAdmin,
  deleteCourseAdmin,
  deleteGuardianReportAdmin,
  deleteLessonAdmin,
  deleteLiveClassAdmin,
  enrollStudentInCourse,
  fetchAllCoupons,
  fetchAllEnrollments,
  fetchBranchManagers,
  fetchBranchRecords,
  fetchCourseLessons,
  fetchCourses,
  fetchGuardianReports,
  fetchLiveClasses,
  fetchSiteSettings,
  fetchStudentEnrollments,
  grantEnrollmentAdmin,
  issueCertificateForCourse,
  saveBranchManagerAdmin,
  saveBranchRecord,
  saveCouponAdmin,
  saveCourseAdmin,
  saveGuardianReportAdmin,
  saveLessonAdmin,
  saveLiveClassAdmin,
  saveSiteSettingsAdmin,
  seedDatabaseWithDemoData,
  syncUserProfile,
  updateEnrollmentProgress,
  updateEnrollmentStatusAdmin,
  validateCouponCode,
  verifyCertificateById,
} from './lib/lmsService';
import {
  SEED_BRANCH_MANAGERS,
  SEED_BRANCH_RECORDS,
  SEED_COURSES,
  SEED_GUARDIAN_REPORTS,
  SEED_LIVE_CLASSES,
  SEED_SITE_SETTINGS,
} from './data/seedCatalog';
import type {
  AppView,
  BranchManagerProfile,
  BranchRecord,
  Coupon,
  Course,
  CourseCategory,
  CourseLevel,
  Enrollment,
  GuardianReport,
  Lesson,
  LiveClass,
  SiteSettings,
} from './types/lms';
import { COURSE_CATEGORIES, COURSE_LEVELS, filterCourses, normalizeHexColor } from './utils/lmsLogic';
import {
  getCategoryLabel,
  getLevelLabel,
  UI_COPY,
  type AppLanguage,
} from './i18n/translations';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { CornerSparkles } from './components/CosmicStarfieldCanvas';
import { AnimatedCounter } from './components/AnimatedCounter';
import { CourseCard } from './components/CourseCard';
import { SpotlightSurface } from './components/SpotlightSurface';
import {
  EnglishCenterSection,
  PlatformFeaturesAndProofSection,
} from './components/HomeShowcaseSections';
import { CourseDetailView } from './components/CourseDetailView';
import { ClassroomPlayerView } from './components/ClassroomPlayerView';
import { LiveClassesView } from './components/LiveClassesView';
import { MyLearningView } from './components/MyLearningView';
import { BranchManagerPanelView } from './components/BranchManagerPanelView';
import { GuardianPanelView } from './components/GuardianPanelView';
import { CertificateVerifyView } from './components/CertificateVerifyView';
import { AdminDashboardView } from './components/AdminDashboardView';

function LmsAppContent() {
  const [lang, setLang] = useState<AppLanguage>(() => {
    try {
      const saved = localStorage.getItem('aec_lang');
      return saved === 'en' ? 'en' : 'bn';
    } catch {
      return 'bn';
    }
  });

  const handleLanguageChange = (nextLang: AppLanguage) => {
    setLang(nextLang);
    try {
      localStorage.setItem('aec_lang', nextLang);
    } catch {
      // Ignore storage errors
    }
  };

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [branchManagerProfile, setBranchManagerProfile] = useState<BranchManagerProfile | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authMessage, setAuthMessage] = useState<string | null>(null);

  const [activeView, setActiveView] = useState<AppView>('home');
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [classroomLessonId, setClassroomLessonId] = useState<string | undefined>(undefined);
  const [classroomLessons, setClassroomLessons] = useState<Lesson[]>([]);

  // Storefront data
  const [courses, setCourses] = useState<Course[]>(SEED_COURSES);
  const [firestoreSeeded, setFirestoreSeeded] = useState(false);
  const [liveClasses, setLiveClasses] = useState<LiveClass[]>(SEED_LIVE_CLASSES);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(SEED_SITE_SETTINGS);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [adminEnrollments, setAdminEnrollments] = useState<Enrollment[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [branchManagers, setBranchManagers] = useState<BranchManagerProfile[]>(SEED_BRANCH_MANAGERS);
  const [branchRecords, setBranchRecords] = useState<BranchRecord[]>(SEED_BRANCH_RECORDS);
  const [guardianReports, setGuardianReports] = useState<GuardianReport[]>(SEED_GUARDIAN_REPORTS);

  // Filters
  const [selectedCategory, setSelectedCategory] = useState<CourseCategory | 'All'>('All');
  const [selectedLevel, setSelectedLevel] = useState<CourseLevel | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const catalogRef = useRef<HTMLDivElement | null>(null);

  const tCatalog = UI_COPY[lang].catalog;
  const tHero = UI_COPY[lang].hero;
  const tFooter = UI_COPY[lang].footer;

  const refreshPublicCatalog = async (adminFlag: boolean) => {
    const [settingsData, coursesData, liveData] = await Promise.all([
      fetchSiteSettings(),
      fetchCourses(adminFlag),
      fetchLiveClasses(adminFlag),
    ]);
    setSiteSettings(settingsData);
    setCourses(coursesData.courses);
    setFirestoreSeeded(coursesData.fromFirestore);
    setLiveClasses(liveData);
  };

  const refreshRoleData = async (currentUser: User, adminFlag: boolean) => {
    const bm = await checkIsBranchManager(currentUser);
    setBranchManagerProfile(bm);
    const [records, reports] = await Promise.all([
      fetchBranchRecords({
        isAdmin: adminFlag,
        managerEmail: bm?.email,
        studentEmail: currentUser.email || undefined,
        guardianEmail: currentUser.email || undefined,
      }),
      fetchGuardianReports({
        isAdmin: adminFlag,
        guardianEmail: currentUser.email || undefined,
        studentEmail: currentUser.email || undefined,
      }),
    ]);
    setBranchRecords(records);
    setGuardianReports(reports);
    if (adminFlag) {
      const bms = await fetchBranchManagers();
      setBranchManagers(bms);
    }
  };

  const refreshAdminData = async () => {
    const [allEnr, allCoupons, bms, records, reports] = await Promise.all([
      fetchAllEnrollments(),
      fetchAllCoupons(),
      fetchBranchManagers(),
      fetchBranchRecords({ isAdmin: true }),
      fetchGuardianReports({ isAdmin: true }),
    ]);
    setAdminEnrollments(allEnr);
    setCoupons(allCoupons);
    setBranchManagers(bms);
    setBranchRecords(records);
    setGuardianReports(reports);
  };

  useEffect(() => {
    void testConnection();
    void refreshPublicCatalog(false);

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const adminFlag = await checkIsAdminUser(currentUser);
        setIsAdmin(adminFlag);
        try {
          await syncUserProfile(currentUser);
        } catch {
          // Non-blocking profile sync
        }
        const myEnr = await fetchStudentEnrollments(currentUser.uid);
        setEnrollments(myEnr);
        await refreshPublicCatalog(adminFlag);
        await refreshRoleData(currentUser, adminFlag);
        if (adminFlag) {
          await refreshAdminData();
        }
      } else {
        setIsAdmin(false);
        setBranchManagerProfile(null);
        setEnrollments([]);
        setAdminEnrollments([]);
        setBranchManagers([]);
        setBranchRecords([]);
        setGuardianReports([]);
        await refreshPublicCatalog(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleSignIn = async () => {
    setAuthBusy(true);
    setAuthMessage(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in.';
      setAuthMessage(msg);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
    if (
      activeView === 'admin' ||
      activeView === 'my-learning' ||
      activeView === 'branch-manager' ||
      activeView === 'guardian'
    ) {
      setActiveView('home');
    }
  };

  const filteredCourses = useMemo(
    () =>
      filterCourses(courses, {
        category: selectedCategory,
        level: selectedLevel,
        searchQuery,
        includeUnpublished: false,
      }),
    [courses, selectedCategory, selectedLevel, searchQuery]
  );

  const enrollmentByCourseId = useMemo(() => {
    const map = new Map<string, Enrollment>();
    for (const enr of enrollments) {
      map.set(enr.courseId, enr);
    }
    return map;
  }, [enrollments]);

  const handleOpenCourseDetail = (course: Course) => {
    setSelectedCourse(course);
    setActiveView('course-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenClassroom = async (course: Course, lessonId?: string) => {
    setSelectedCourse(course);
    setClassroomLessonId(lessonId);
    const enrolled = enrollmentByCourseId.has(course.id);
    const lessonIds = course.syllabusSummary?.map((s) => s.id);
    const loadedLessons = await fetchCourseLessons(course.id, isAdmin, enrolled, lessonIds);
    setClassroomLessons(loadedLessons);
    setActiveView('classroom');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEnroll = async (
    course: Course,
    finalPriceBdt: number,
    promoCode?: string
  ) => {
    if (!user) return;
    const created = await enrollStudentInCourse({
      user,
      course,
      amountPaidBdt: finalPriceBdt,
      promoCodeUsed: promoCode,
    });
    setEnrollments((prev) => [
      ...prev.filter((e) => e.courseId !== course.id),
      created,
    ]);
    await handleOpenClassroom(course);
  };

  const handleUpdateProgress = async (
    enrollmentId: string,
    completedLessonIds: string[],
    quizScores: Record<string, number>,
    progressPercent: number
  ) => {
    const status = progressPercent >= 100 ? 'completed' : 'active';
    await updateEnrollmentProgress({
      enrollmentId,
      completedLessonIds,
      quizScores,
      progressPercent,
      status,
    });
    setEnrollments((prev) =>
      prev.map((e) =>
        e.id === enrollmentId
          ? { ...e, completedLessonIds, quizScores, progressPercent, status }
          : e
      )
    );
  };

  const scrollToCatalog = () => {
    setActiveView('home');
    setTimeout(() => {
      catalogRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  const theme = {
    ...SEED_SITE_SETTINGS.themeColors!,
    ...(siteSettings.themeColors || {}),
  };
  const copy = {
    ...SEED_SITE_SETTINGS.sectionCopy!,
    ...(siteSettings.sectionCopy || {}),
  };
  const primaryAccent = normalizeHexColor(theme.primaryAccent, '#1CAB55');
  const pageBg = normalizeHexColor(theme.pageBg, '#000000');
  const catalogBg = normalizeHexColor(theme.catalogBg, '#060E09');
  const catalogGlow = normalizeHexColor(theme.catalogGlow, '#059669');
  const spotlightColor = normalizeHexColor(theme.spotlightColor, primaryAccent);
  const spotlightEnabled = theme.spotlightEnabled !== false;
  const footerBg = normalizeHexColor(theme.footerBg, '#000000');
  const animationsEnabled = theme.animationsEnabled !== false;

  const catalogHeading =
    lang === 'bn' ? copy.catalogHeadingBn || tCatalog.heading : copy.catalogHeadingEn || tCatalog.heading;
  const catalogSub =
    lang === 'bn' ? copy.catalogSubBn || tCatalog.subheading : copy.catalogSubEn || tCatalog.subheading;
  const catalogExploreCta =
    lang === 'bn' ? copy.catalogExploreCtaBn || 'এক্সপ্লোর করুন →' : copy.catalogExploreCtaEn || 'Explore All Courses →';

  const brandName = siteSettings.brandName?.trim() || UI_COPY[lang].brand;
  const hotline = siteSettings.hotline?.trim() || '16910 (24x7)';
  const supportEmail = siteSettings.supportEmail?.trim() || 'support@alomsenglish.com';
  const footerTagline = lang === 'bn' ? copy.footerTaglineBn || tFooter.tagline : copy.footerTaglineEn || tFooter.tagline;
  const footerCopyright = lang === 'bn' ? copy.footerCopyrightBn || tFooter.copyright : copy.footerCopyrightEn || tFooter.copyright;

  return (
    <div id="top" style={{ backgroundColor: pageBg }} className="min-h-screen flex flex-col text-white">
      <Navbar
        activeView={activeView}
        onNavigate={(view) => {
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        user={user}
        isAdmin={isAdmin}
        isBranchManager={Boolean(branchManagerProfile)}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        authBusy={authBusy}
        lang={lang}
        onChangeLang={handleLanguageChange}
        searchQuery={searchQuery}
        onSearchChange={(q) => setSearchQuery(q)}
        onSearchSubmit={scrollToCatalog}
        settings={siteSettings}
      />

      {authMessage && (
        <div className="bg-rose-950 border-b border-rose-800 px-4 py-2 text-center text-xs text-rose-100">
          {authMessage}
        </div>
      )}

      <div className="flex-1">
        {activeView === 'home' && (
          <div style={{ backgroundColor: pageBg }}>
            <HeroSection
              settings={siteSettings}
              onSelectCategory={(cat) => setSelectedCategory(cat)}
              onExploreCourses={scrollToCatalog}
              onEnrollNow={scrollToCatalog}
              lang={lang}
            />

            <EnglishCenterSection
              settings={siteSettings}
              onSelectCategory={(cat) => {
                setSelectedCategory(cat);
                scrollToCatalog();
              }}
              onOpenLiveClasses={() => {
                setActiveView('live-classes');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              lang={lang}
            />

            {/* Section 3: Dark Emerald-Glow Online Courses Showcase */}
            <main ref={catalogRef} className="max-w-7xl mx-auto px-4 sm:px-6 pb-12 scroll-mt-20">
              <SpotlightSurface
                spotlightColor={catalogGlow}
                intensityAlpha={0.22}
                enabled={spotlightEnabled}
                style={{ backgroundColor: catalogBg }}
                className="relative overflow-hidden rounded-[28px] border border-white/10 px-6 sm:px-10 py-10 sm:py-12"
                data-testid="catalog-spotlight-section"
              >
                <div
                  aria-hidden="true"
                  style={{ backgroundColor: `${catalogGlow}33` }}
                  className={`${animationsEnabled ? 'tms-aurora-glow' : ''} pointer-events-none absolute -bottom-24 -right-24 w-[480px] h-[360px] rounded-full blur-3xl`}
                />
                <CornerSparkles color="emerald" />

                <div className="relative text-center max-w-3xl mx-auto">
                  <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold tracking-tight bg-gradient-to-r from-[#4ADE80] via-[#A3E635] to-[#FDE047] bg-clip-text text-transparent">
                    {catalogHeading}
                  </h2>
                  <p className="mt-1.5 text-xs sm:text-sm text-slate-300">
                    {catalogSub}
                  </p>
                </div>

                {/* Search + Filter Bar */}
                <div className="relative mt-7 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div
                    role="tablist"
                    aria-label="Course category tracks"
                    className="flex items-center gap-1.5 p-1 bg-white/[0.04] border border-white/10 rounded-xl overflow-x-auto"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={selectedCategory === 'All'}
                      onClick={() => setSelectedCategory('All')}
                      style={{
                        backgroundColor: selectedCategory === 'All' ? primaryAccent : 'transparent',
                        color: selectedCategory === 'All' ? '#FFFFFF' : '#CBD5E1',
                      }}
                      className="px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer hover:text-white"
                    >
                      {getCategoryLabel('All', lang)}
                    </button>
                    {COURSE_CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        role="tab"
                        aria-selected={selectedCategory === cat}
                        onClick={() => setSelectedCategory(cat)}
                        style={{
                          backgroundColor: selectedCategory === cat ? primaryAccent : 'transparent',
                          color: selectedCategory === cat ? '#FFFFFF' : '#CBD5E1',
                        }}
                        className="px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer hover:text-white"
                      >
                        {getCategoryLabel(cat, lang)}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <div className="relative flex-1 sm:w-56">
                      <label htmlFor="catalog-course-search" className="sr-only">
                        Search English courses
                      </label>
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="catalog-course-search"
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={tHero.searchPlaceholder}
                        className="w-full h-9 pl-8 pr-3 bg-[#0E1611] border border-white/15 rounded-lg text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                    <label htmlFor="level-filter" className="sr-only">
                      {tCatalog.levelLabel}
                    </label>
                    <select
                      id="level-filter"
                      value={selectedLevel}
                      onChange={(e) => setSelectedLevel(e.target.value as CourseLevel | 'All')}
                      className="h-9 px-3 bg-[#0E1611] border border-white/15 rounded-lg text-xs font-medium text-white"
                    >
                      <option value="All">{getLevelLabel('All', lang)}</option>
                      {COURSE_LEVELS.filter((lvl) => lvl !== 'All Levels').map((lvl) => (
                        <option key={lvl} value={lvl}>
                          {getLevelLabel(lvl, lang)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="relative mt-4 flex items-center justify-between text-xs text-slate-400">
                  <span className="font-mono tabular-nums" data-testid="course-count">
                    {tCatalog.showingPrefix}{' '}
                    <AnimatedCounter
                      value={filteredCourses.length}
                      lang={lang}
                      enabled={animationsEnabled}
                      immediate
                      durationMs={450}
                    />{' '}
                    {filteredCourses.length === 1
                      ? tCatalog.courseSingular
                      : tCatalog.coursePlural}
                  </span>
                  {(selectedCategory !== 'All' || selectedLevel !== 'All' || searchQuery) && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategory('All');
                        setSelectedLevel('All');
                        setSearchQuery('');
                      }}
                      className="text-emerald-400 font-semibold hover:underline cursor-pointer"
                    >
                      {tCatalog.resetFilters}
                    </button>
                  )}
                </div>

                {filteredCourses.length === 0 ? (
                  <div className="relative mt-6 bg-[#0B120E] border border-white/10 rounded-2xl p-12 text-center">
                    <p className="text-base font-bold text-white">{tCatalog.emptyTitle}</p>
                    <p className="mt-1 text-sm text-slate-400">{tCatalog.emptyDesc}</p>
                  </div>
                ) : (
                  <div
                    className="relative mt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
                    data-testid="course-grid"
                  >
                    {filteredCourses.map((course) => {
                      const enr = enrollmentByCourseId.get(course.id);
                      return (
                        <CourseCard
                          key={course.id}
                          course={course}
                          isEnrolled={Boolean(enr)}
                          progressPercent={enr?.progressPercent || 0}
                          onOpenCourse={handleOpenCourseDetail}
                          lang={lang}
                          spotlightColor={spotlightColor}
                          spotlightEnabled={spotlightEnabled}
                          animationsEnabled={animationsEnabled}
                        />
                      );
                    })}
                  </div>
                )}

                <div className="relative mt-8 flex justify-center">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('All');
                      setSelectedLevel('All');
                      setSearchQuery('');
                    }}
                    style={{
                      backgroundColor: primaryAccent,
                      boxShadow: `0 0 24px ${primaryAccent}55`,
                    }}
                    className={`${animationsEnabled ? 'aec-light-sweep' : ''} px-7 py-2.5 hover:opacity-95 text-white text-xs sm:text-sm font-semibold rounded-full inline-flex items-center gap-2 transition-opacity cursor-pointer`}
                  >
                    <span>{catalogExploreCta}</span>
                  </button>
                </div>
              </SpotlightSurface>
            </main>

            <PlatformFeaturesAndProofSection
              settings={siteSettings}
              courses={courses}
              onOpenCourse={handleOpenCourseDetail}
              onEnrollNow={scrollToCatalog}
              lang={lang}
            />
          </div>
        )}

        {activeView === 'course-detail' && selectedCourse && (
          <CourseDetailView
            course={selectedCourse}
            enrollment={enrollmentByCourseId.get(selectedCourse.id)}
            isSignedIn={Boolean(user)}
            onBack={() => setActiveView('home')}
            onOpenClassroom={handleOpenClassroom}
            onValidateCoupon={validateCouponCode}
            onEnroll={handleEnroll}
            onSignIn={handleSignIn}
            lang={lang}
          />
        )}

        {activeView === 'classroom' && selectedCourse && (
          <ClassroomPlayerView
            course={selectedCourse}
            lessons={classroomLessons}
            initialLessonId={classroomLessonId}
            enrollment={enrollmentByCourseId.get(selectedCourse.id)}
            isSignedIn={Boolean(user)}
            isAdmin={isAdmin}
            onBack={() => setActiveView('course-detail')}
            onUpdateProgress={handleUpdateProgress}
            onIssueCertificate={async (course, scorePercent) => {
              if (!user) throw new Error('Sign in required');
              return issueCertificateForCourse({ user, course, scorePercent });
            }}
            onSignIn={handleSignIn}
          />
        )}

        {activeView === 'live-classes' && (
          <div className="bg-slate-50 text-slate-900 min-h-screen">
            <LiveClassesView liveClasses={liveClasses} lang={lang} />
          </div>
        )}

        {activeView === 'my-learning' && (
          <div className="bg-slate-50 text-slate-900 min-h-screen">
            <MyLearningView
              user={user}
              courses={courses}
              enrollments={enrollments}
              branchRecords={branchRecords}
              guardianReports={guardianReports}
              onSignIn={handleSignIn}
              onBrowseCourses={scrollToCatalog}
              onOpenClassroom={(course) => handleOpenClassroom(course)}
              lang={lang}
            />
          </div>
        )}

        {activeView === 'branch-manager' && (
          <div className="bg-slate-50 text-slate-900 min-h-screen">
            <BranchManagerPanelView
              user={user}
              isAdmin={isAdmin}
              branchManagerProfile={branchManagerProfile}
              records={branchRecords}
              campuses={siteSettings.campuses || SEED_SITE_SETTINGS.campuses!}
              onSignIn={handleSignIn}
              onSaveRecord={async (rec, isNew) => {
                await saveBranchRecord(rec, isNew);
                if (user) {
                  await refreshRoleData(user, isAdmin);
                }
              }}
              onDeleteRecord={async (id) => {
                await deleteBranchRecord(id);
                if (user) {
                  await refreshRoleData(user, isAdmin);
                }
              }}
              lang={lang}
            />
          </div>
        )}

        {activeView === 'guardian' && (
          <div className="bg-slate-50 text-slate-900 min-h-screen">
            <GuardianPanelView
              user={user}
              isAdmin={isAdmin}
              reports={guardianReports}
              branchRecords={branchRecords}
              onSignIn={handleSignIn}
              onBrowseCourses={scrollToCatalog}
              lang={lang}
            />
          </div>
        )}

        {activeView === 'verify-cert' && (
          <div className="bg-slate-50 text-slate-900 min-h-screen">
            <CertificateVerifyView onVerifyCert={verifyCertificateById} lang={lang} />
          </div>
        )}

        {activeView === 'admin' && (
          <div className="bg-[#050816] text-slate-100 min-h-screen">
            <AdminDashboardView
              user={user}
              isAdmin={isAdmin}
              courses={courses}
              enrollments={adminEnrollments}
              liveClasses={liveClasses}
              coupons={coupons}
              siteSettings={siteSettings}
              branchManagers={branchManagers}
              guardianReports={guardianReports}
              firestoreSeeded={firestoreSeeded}
              onSignIn={handleSignIn}
              onVisitWebsite={() => {
                setActiveView('home');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onOpenPortal={(portalView) => {
                setActiveView(portalView);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onSeedDatabase={async () => {
                await seedDatabaseWithDemoData();
                await refreshPublicCatalog(true);
                await refreshAdminData();
              }}
              onSaveCourse={async (course, isNew) => {
                await saveCourseAdmin(course, isNew);
                await refreshPublicCatalog(true);
              }}
              onDeleteCourse={async (courseId) => {
                await deleteCourseAdmin(courseId);
                await refreshPublicCatalog(true);
              }}
              onFetchLessonsForCourse={async (courseId) =>
                fetchCourseLessons(courseId, true, true)
              }
              onSaveLesson={async (course, lesson, isNew) => {
                await saveLessonAdmin(course, lesson, isNew);
                await refreshPublicCatalog(true);
              }}
              onDeleteLesson={async (course, lessonId) => {
                await deleteLessonAdmin(course, lessonId);
                await refreshPublicCatalog(true);
              }}
              onGrantEnrollment={async (params) => {
                await grantEnrollmentAdmin(params);
                await refreshAdminData();
              }}
              onUpdateEnrollmentStatus={async (enrollmentId, status) => {
                await updateEnrollmentStatusAdmin(enrollmentId, status);
                await refreshAdminData();
              }}
              onSaveLiveClass={async (item, isNew) => {
                await saveLiveClassAdmin(item, isNew);
                await refreshPublicCatalog(true);
              }}
              onDeleteLiveClass={async (id) => {
                await deleteLiveClassAdmin(id);
                await refreshPublicCatalog(true);
              }}
              onSaveCoupon={async (coupon, isNew) => {
                await saveCouponAdmin(coupon, isNew);
                await refreshAdminData();
              }}
              onDeleteCoupon={async (code) => {
                await deleteCouponAdmin(code);
                await refreshAdminData();
              }}
              onSaveSiteSettings={async (settings) => {
                await saveSiteSettingsAdmin(settings);
                await refreshPublicCatalog(true);
              }}
              onSaveBranchManager={async (manager, isNew) => {
                await saveBranchManagerAdmin(manager, isNew);
                await refreshAdminData();
              }}
              onDeleteBranchManager={async (managerId) => {
                await deleteBranchManagerAdmin(managerId);
                await refreshAdminData();
              }}
              onSaveGuardianReport={async (report, isNew) => {
                await saveGuardianReportAdmin(report, isNew);
                await refreshAdminData();
              }}
              onDeleteGuardianReport={async (reportId) => {
                await deleteGuardianReportAdmin(reportId);
                await refreshAdminData();
              }}
              lang={lang}
            />
          </div>
        )}
      </div>

      {/* 4-column Dark Footer */}
      {activeView !== 'admin' && (
        <footer
          style={{ backgroundColor: footerBg }}
          className="text-slate-300 border-t border-white/10"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              <div>
                <p className="text-lg font-extrabold text-white font-display">
                  {brandName}
                </p>
                <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                  {footerTagline}
                </p>
              </div>

              <div>
                <h3 className="text-sm font-bold text-white mb-3">
                  {lang === 'bn' ? 'একাডেমি ও প্যানেল' : 'Academy & Portals'}
                </h3>
                <ul className="space-y-2 text-xs text-slate-400">
                  <li>
                    <button type="button" onClick={scrollToCatalog} className="hover:text-white cursor-pointer">
                      {tFooter.courses}
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveView('live-classes');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="hover:text-white cursor-pointer"
                    >
                      {tFooter.liveClasses}
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveView('my-learning');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="hover:text-white cursor-pointer"
                    >
                      {UI_COPY[lang].nav.myLearning}
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveView('guardian');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="hover:text-white cursor-pointer"
                    >
                      {UI_COPY[lang].nav.guardian}
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveView('branch-manager');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="hover:text-white cursor-pointer"
                    >
                      {UI_COPY[lang].nav.branchManager}
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveView('verify-cert');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="hover:text-white cursor-pointer"
                    >
                      {tFooter.verifyCert}
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveView('admin');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="hover:text-white cursor-pointer"
                    >
                      {tFooter.admin}
                    </button>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-sm font-bold text-white mb-3">
                  {lang === 'bn' ? 'জনপ্রিয় কোর্সসমূহ' : 'Popular Tracks'}
                </h3>
                <ul className="space-y-2 text-xs text-slate-400">
                  {(['IELTS', 'Spoken English', 'Grammar & Writing', 'Academic (SSC/HSC)'] as CourseCategory[]).map(
                    (cat) => (
                      <li key={cat}>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCategory(cat);
                            scrollToCatalog();
                          }}
                          className="hover:text-white cursor-pointer"
                        >
                          {getCategoryLabel(cat, lang)}
                        </button>
                      </li>
                    )
                  )}
                </ul>
              </div>

              <div>
                <h3 className="text-sm font-bold text-white mb-3">
                  {lang === 'bn' ? 'আমাদের যোগাযোগ মাধ্যম' : 'Contact Us'}
                </h3>
                <div className="space-y-2 text-xs text-slate-400">
                  <p>
                    {lang === 'bn' ? 'হেল্পলাইন:' : 'Hotline:'}{' '}
                    <span style={{ color: primaryAccent }} className="font-mono font-semibold">
                      {hotline}
                    </span>
                  </p>
                  <p>
                    {lang === 'bn' ? 'ইমেইল:' : 'Email:'}{' '}
                    <span style={{ color: primaryAccent }}>{supportEmail}</span>
                  </p>
                  <p>
                    {lang === 'bn'
                      ? 'উত্তরা · পান্থপথ · মিরপুর-১০, ঢাকা'
                      : 'Uttara · Panthapath · Mirpur-10, Dhaka'}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-white/10 text-center text-xs text-slate-500">
              {footerCopyright}
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LmsAppContent />
    </ErrorBoundary>
  );
}
