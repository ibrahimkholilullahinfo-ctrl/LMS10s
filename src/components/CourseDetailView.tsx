import { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  HelpCircle,
  Lock,
  PlayCircle,
  Tag,
} from 'lucide-react';
import type { Coupon, Course, Enrollment, SyllabusItem } from '../types/lms';
import { calculateDiscountedPrice } from '../utils/lmsLogic';
import {
  formatLocalizedBdt,
  getCategoryLabel,
  getLevelLabel,
  getLocalizedCourseFields,
  toLocalizedDigits,
  UI_COPY,
  type AppLanguage,
} from '../i18n/translations';

interface CourseDetailViewProps {
  course: Course;
  enrollment: Enrollment | undefined;
  isSignedIn: boolean;
  onBack: () => void;
  onOpenClassroom: (course: Course, initialLessonId?: string) => void;
  onValidateCoupon: (code: string) => Promise<Coupon | null>;
  onEnroll: (course: Course, finalPriceBdt: number, promoCode?: string) => Promise<void>;
  onSignIn: () => void;
  lang: AppLanguage;
}

export function CourseDetailView({
  course,
  enrollment,
  isSignedIn,
  onBack,
  onOpenClassroom,
  onValidateCoupon,
  onEnroll,
  onSignIn,
  lang,
}: CourseDetailViewProps) {
  const [promoInput, setPromoInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [promoStatus, setPromoStatus] = useState<string | null>(null);
  const [applyingPromo, setApplyingPromo] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  const [imgError, setImgError] = useState(false);

  const t = UI_COPY[lang].detail;
  const localized = getLocalizedCourseFields(course, lang);

  const syllabus = course.syllabusSummary || [];
  const groupedModules = syllabus.reduce<Record<string, SyllabusItem[]>>((acc, item) => {
    const mod = item.moduleTitle || 'Curriculum';
    if (!acc[mod]) acc[mod] = [];
    acc[mod].push(item);
    return acc;
  }, {});

  const { finalPriceBdt, savingsBdt } = calculateDiscountedPrice(
    course.priceBdt,
    appliedCoupon ? appliedCoupon.discountPercent : 0
  );

  const handleApplyPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = promoInput.trim();
    if (!cleaned) {
      setPromoStatus(lang === 'bn' ? 'ALOM20 এর মতো প্রোমো কোড লিখুন।' : 'Enter a promo code such as ALOM20.');
      return;
    }
    setApplyingPromo(true);
    setPromoStatus(null);
    try {
      const found = await onValidateCoupon(cleaned);
      if (found) {
        setAppliedCoupon(found);
        setPromoStatus(
          lang === 'bn'
            ? `প্রোমো ${found.code} প্রয়োগ হয়েছে (${toLocalizedDigits(found.discountPercent, 'bn')}% ছাড়)।`
            : `Promo ${found.code} applied (${found.discountPercent}% off).`
        );
      } else {
        setAppliedCoupon(null);
        setPromoStatus(
          lang === 'bn'
            ? 'কোডটি সঠিক নয় বা মেয়াদ শেষ। ALOM20 ব্যবহার করে দেখুন।'
            : 'Code not found or expired. Try ALOM20.'
        );
      }
    } finally {
      setApplyingPromo(false);
    }
  };

  const handleEnrollClick = async () => {
    if (!isSignedIn) {
      onSignIn();
      return;
    }
    setEnrolling(true);
    try {
      await onEnroll(course, finalPriceBdt, appliedCoupon?.code);
    } finally {
      setEnrolling(false);
    }
  };

  const getLessonIcon = (type: SyllabusItem['type']) => {
    if (type === 'quiz') return <HelpCircle className="w-4 h-4 text-amber-600 shrink-0" />;
    if (type === 'reading') return <FileText className="w-4 h-4 text-sky-600 shrink-0" />;
    return <PlayCircle className="w-4 h-4 text-emerald-600 shrink-0" />;
  };

  return (
    <div className="bg-slate-50 text-slate-900 min-h-screen pb-16">
      <div className="bg-[#0B1221] text-white py-10 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-xs font-medium text-slate-300 hover:text-white mb-6 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t.back}</span>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2 text-xs text-emerald-400">
                <span className="font-semibold">{getCategoryLabel(course.category, lang)}</span>
                <span aria-hidden="true">·</span>
                <span>{getLevelLabel(course.level, lang)}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{localized.durationLabel}</span>
              </div>
              <h1 className="mt-3 text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white text-balance">
                {localized.title}
              </h1>
              <p className="mt-3 text-base text-slate-300 leading-relaxed max-w-2xl">
                {localized.subtitle}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-6 text-sm text-slate-300">
                <div>
                  <span className="text-slate-400">{t.instructor} </span>
                  <span className="font-semibold text-white">{localized.instructorName}</span>
                  {course.instructorTitle && (
                    <span className="text-slate-400"> ({course.instructorTitle})</span>
                  )}
                </div>
                <div className="font-mono tabular-nums text-xs text-slate-300">
                  {toLocalizedDigits((course.enrolledCount || 0).toLocaleString('en-US'), lang)} {t.enrolled} · {t.rating}{' '}
                  {toLocalizedDigits(course.rating || 4.9, lang)}/{toLocalizedDigits(5, lang)}
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 bg-white text-slate-900 rounded-xl border border-slate-200 overflow-hidden">
              <div className="aspect-[16/9] bg-slate-900 overflow-hidden">
                {course.thumbnailUrl && !imgError ? (
                  <img
                    src={course.thumbnailUrl}
                    alt={localized.title}
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-slate-900 to-rose-950 p-5 flex items-end text-white">
                    <p className="font-bold text-sm">{localized.title}</p>
                  </div>
                )}
              </div>

              <div className="p-6">
                {enrollment ? (
                  <div>
                    <div className="flex items-center gap-2 text-emerald-700 text-sm font-semibold">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>
                        {toLocalizedDigits(enrollment.progressPercent, lang)}% {t.complete}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenClassroom(course)}
                      className="mt-4 w-full py-3 px-4 bg-[#1CAB55] hover:bg-[#169148] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                    >
                      {t.enterClassroom}
                    </button>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-baseline gap-2.5">
                      <span className="text-3xl font-extrabold text-slate-900 font-mono tabular-nums">
                        {finalPriceBdt === 0
                          ? UI_COPY[lang].catalog.freeLabel
                          : formatLocalizedBdt(finalPriceBdt, lang)}
                      </span>
                      {course.originalPriceBdt && course.originalPriceBdt > finalPriceBdt && (
                        <span className="text-sm text-slate-400 line-through font-mono tabular-nums">
                          {formatLocalizedBdt(course.originalPriceBdt, lang)}
                        </span>
                      )}
                    </div>
                    {savingsBdt > 0 && (
                      <p className="mt-1 text-xs font-medium text-emerald-700 font-mono tabular-nums">
                        {lang === 'bn'
                          ? `${appliedCoupon?.code} কোডে সাশ্রয় ${formatLocalizedBdt(savingsBdt, 'bn')}`
                          : `You save ${formatLocalizedBdt(savingsBdt, 'en')} with ${appliedCoupon?.code}`}
                      </p>
                    )}

                    <form onSubmit={handleApplyPromo} className="mt-4 flex gap-2">
                      <label htmlFor="promo-code-input" className="sr-only">
                        Promo code
                      </label>
                      <div className="relative flex-1">
                        <Tag className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="promo-code-input"
                          type="text"
                          value={promoInput}
                          onChange={(e) => setPromoInput(e.target.value)}
                          placeholder={t.promoPlaceholder}
                          className="w-full h-9 pl-8 pr-3 border border-slate-200 rounded-lg text-xs uppercase font-mono focus:outline-none focus:border-[#1CAB55]"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={applyingPromo}
                        className="px-3 h-9 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {applyingPromo ? t.checking : t.apply}
                      </button>
                    </form>
                    {promoStatus && (
                      <p
                        className={`mt-1.5 text-xs ${
                          appliedCoupon ? 'text-emerald-700' : 'text-rose-600'
                        }`}
                      >
                        {promoStatus}
                      </p>
                    )}

                    <button
                      type="button"
                      onClick={handleEnrollClick}
                      disabled={enrolling}
                      className="mt-5 w-full py-3 px-4 bg-[#1CAB55] hover:bg-[#169148] disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                    >
                      {enrolling
                        ? t.enrolling
                        : isSignedIn
                        ? t.enrollNow
                        : t.signInToEnroll}
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenClassroom(course)}
                      className="mt-2.5 w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                    >
                      {t.tryPreview}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-10">
        <div className="max-w-3xl">
          <h2 className="text-xl font-bold text-slate-900">{t.syllabusTitle}</h2>
          <p className="mt-1 text-sm text-slate-600">{t.syllabusSubtitle}</p>

          <div className="mt-6 space-y-6">
            {Object.entries(groupedModules).length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-6 text-sm text-slate-500">
                {lang === 'bn'
                  ? 'ইনস্ট্রাক্টর সিলেবাস মডিউল আপডেট করছেন।'
                  : 'Syllabus modules are being updated by the instructor.'}
              </div>
            ) : (
              Object.entries(groupedModules).map(([moduleTitle, items]) => (
                <section
                  key={moduleTitle}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden"
                >
                  <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900">{moduleTitle}</h3>
                    <span className="text-xs text-slate-500 font-mono tabular-nums">
                      {toLocalizedDigits(items.length, lang)} {UI_COPY[lang].catalog.lessonsUnit}
                    </span>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {items.map((item) => {
                      const canOpen = Boolean(enrollment) || item.isFreePreview;
                      return (
                        <div
                          key={item.id}
                          className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/80 transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {getLessonIcon(item.type)}
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-slate-900 truncate">
                                {item.title}
                              </p>
                              <p className="text-xs text-slate-500 font-mono tabular-nums">
                                {item.type.toUpperCase()} · {item.durationLabel}
                                {item.isFreePreview && !enrollment ? ` · ${t.freePreview}` : ''}
                              </p>
                            </div>
                          </div>

                          {canOpen ? (
                            <button
                              type="button"
                              onClick={() => onOpenClassroom(course, item.id)}
                              className="px-3 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              {t.openLesson}
                            </button>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs text-slate-400 whitespace-nowrap shrink-0">
                              <Lock className="w-3.5 h-3.5" />
                              <span>{t.locked}</span>
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
