import {
  ArrowRight,
  Award,
  BookOpenCheck,
  CheckCircle2,
  GraduationCap,
  MessageSquareQuote,
  PlayCircle,
  Sparkles,
  Star,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import type { Course, CourseCategory, SiteSettings, StudyResourceTab } from '../types/lms';
import { SEED_SITE_SETTINGS } from '../data/seedCatalog';
import { CornerSparkles } from './CosmicStarfieldCanvas';
import { AnimatedCounter } from './AnimatedCounter';
import { BobbingEnrollButton, SpotlightSurface } from './SpotlightSurface';
import { toLocalizedDigits, UI_COPY, type AppLanguage } from '../i18n/translations';
import {
  filterStudyResourcesByTab,
  normalizeHexColor,
  STUDY_RESOURCE_TABS,
} from '../utils/lmsLogic';

const RESOURCE_TAB_BN: Record<StudyResourceTab, string> = {
  'IELTS Mock Tests': 'IELTS মক টেস্ট',
  'Spoken Phrasebooks': 'স্পোকেন ফ্রেজবুক',
  'HSC/SSC Notes': 'HSC/SSC বোর্ড নোটস',
  'Kids Worksheets': 'কিডস ওয়ার্কশিট',
};

export function EnglishCenterSection({
  settings,
  onSelectCategory,
  onOpenLiveClasses,
  lang,
}: {
  settings: SiteSettings;
  onSelectCategory: (cat: CourseCategory) => void;
  onOpenLiveClasses: () => void;
  lang: AppLanguage;
}) {
  const t = UI_COPY[lang].centers;
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});

  const copy = {
    ...SEED_SITE_SETTINGS.sectionCopy!,
    ...(settings.sectionCopy || {}),
  };
  const theme = {
    ...SEED_SITE_SETTINGS.themeColors!,
    ...(settings.themeColors || {}),
  };
  const primaryAccent = normalizeHexColor(theme.primaryAccent, '#1CAB55');
  const centersBg = normalizeHexColor(theme.centersBg, '#0B0708');
  const centersGlow = normalizeHexColor(theme.centersGlow, '#BE123C');
  const spotlightColor = normalizeHexColor(theme.spotlightColor, centersGlow);
  const spotlightEnabled = theme.spotlightEnabled !== false;
  const animationsEnabled = theme.animationsEnabled !== false;

  const heading = lang === 'bn' ? copy.centerHeadingBn || t.heading : copy.centerHeadingEn || t.heading;
  const subheading = lang === 'bn' ? copy.centerSubBn || t.subheading : copy.centerSubEn || t.subheading;
  const ctaLabel = lang === 'bn' ? copy.centerCtaBn || t.cta : copy.centerCtaEn || t.cta;

  const branches =
    settings.campuses && settings.campuses.length > 0
      ? settings.campuses
      : SEED_SITE_SETTINGS.campuses!;

  const programs =
    settings.offlinePrograms && settings.offlinePrograms.length > 0
      ? settings.offlinePrograms
      : SEED_SITE_SETTINGS.offlinePrograms!;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-10">
      <SpotlightSurface
        spotlightColor={spotlightColor}
        intensityAlpha={0.22}
        enabled={spotlightEnabled}
        style={{ backgroundColor: centersBg }}
        className="relative overflow-hidden rounded-[28px] border border-white/10 px-6 sm:px-10 py-10 sm:py-12"
        data-testid="centers-spotlight-section"
      >
        <div
          aria-hidden="true"
          style={{ backgroundColor: `${centersGlow}40` }}
          className={`${animationsEnabled ? 'tms-aurora-glow' : ''} pointer-events-none absolute -bottom-24 -right-20 w-[480px] h-[380px] rounded-full blur-3xl`}
        />
        <CornerSparkles color="crimson" />

        <div className="relative text-center max-w-2xl mx-auto">
          <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold tracking-tight bg-gradient-to-r from-[#FFE4C4] via-[#FDBA74] to-[#FDA4AF] bg-clip-text text-transparent">
            {heading}
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-300">{subheading}</p>
        </div>

        {/* Dynamic Campus Cards Row */}
        <div className="relative mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {branches.map((branch, idx) => {
            const name = lang === 'bn' ? branch.nameBn : branch.nameEn;
            const address = lang === 'bn' ? branch.addressBn : branch.addressEn;
            return (
              <motion.div
                key={branch.id}
                initial={animationsEnabled ? { opacity: 0.92, y: 8 } : false}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: animationsEnabled ? 0.25 : 0, delay: animationsEnabled ? idx * 0.04 : 0 }}
                whileHover={animationsEnabled ? { y: -3 } : undefined}
              >
                <SpotlightSurface
                  spotlightColor={centersGlow}
                  intensityAlpha={0.26}
                  enabled={spotlightEnabled}
                  className="h-full bg-white/[0.04] hover:bg-white/[0.07] border border-white/10 rounded-2xl p-4 transition-colors"
                >
                  <h3 className="text-sm font-bold text-white">{name}</h3>
                  <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                    {address}
                  </p>
                </SpotlightSurface>
              </motion.div>
            );
          })}
        </div>

        {/* Dynamic Offline / Live Program Cards */}
        <div className="relative mt-7 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {programs.map((prog, idx) => {
            const title = lang === 'bn' ? prog.titleBn : prog.titleEn;
            const audience = lang === 'bn' ? prog.audienceBn : prog.audienceEn;
            const showImg = Boolean(prog.imageUrl) && !failedImages[idx];
            return (
              <motion.div
                key={prog.id}
                whileHover={animationsEnabled ? { y: -5, scale: 1.02 } : undefined}
                transition={{ duration: 0.18 }}
              >
                <SpotlightSurface
                  spotlightColor={spotlightColor}
                  intensityAlpha={0.28}
                  enabled={spotlightEnabled}
                  className={`h-full rounded-2xl ${
                    prog.highlighted
                      ? `p-[1.5px] bg-gradient-to-b from-amber-400 via-orange-500 to-red-600 ${
                          animationsEnabled ? 'tms-featured-card-glow' : ''
                        }`
                      : 'p-[1px] bg-white/15 hover:bg-white/30 transition-colors'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectCategory(prog.category)}
                    className="w-full h-full text-left rounded-[15px] bg-[#121014] p-3 cursor-pointer flex flex-col"
                  >
                    <div className="aspect-square w-full rounded-xl overflow-hidden bg-gradient-to-br from-slate-800 to-rose-950 flex items-center justify-center">
                      {showImg ? (
                        <img
                          src={prog.imageUrl}
                          alt={title}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [idx]: true }))
                          }
                          className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                        />
                      ) : (
                        <div className="p-3 text-center">
                          <Sparkles className="w-7 h-7 text-amber-300 mx-auto" />
                          <p className="mt-2 text-xs font-bold text-white">{title}</p>
                        </div>
                      )}
                    </div>
                    <p className="mt-3 text-xs sm:text-sm font-bold text-white truncate">
                      {title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400 truncate">
                      {audience}
                    </p>
                  </button>
                </SpotlightSurface>
              </motion.div>
            );
          })}
        </div>

        <div className="relative mt-8 flex justify-center">
          <motion.button
            type="button"
            whileHover={animationsEnabled ? { scale: 1.04 } : undefined}
            whileTap={animationsEnabled ? { scale: 0.97 } : undefined}
            onClick={onOpenLiveClasses}
            style={{ backgroundColor: primaryAccent }}
            className={`${animationsEnabled ? 'aec-light-sweep' : ''} px-6 py-2.5 hover:opacity-90 text-white text-xs sm:text-sm font-semibold rounded-full inline-flex items-center gap-2 transition-opacity cursor-pointer`}
          >
            <span>{ctaLabel}</span>
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </div>
      </SpotlightSurface>
    </section>
  );
}

export function PlatformFeaturesAndProofSection({
  settings,
  courses,
  onOpenCourse,
  onEnrollNow,
  lang,
}: {
  settings: SiteSettings;
  courses: Course[];
  onOpenCourse: (course: Course) => void;
  onEnrollNow: () => void;
  lang: AppLanguage;
}) {
  const f = UI_COPY[lang].features;
  const p = UI_COPY[lang].proof;
  const [offlineErrors, setOfflineErrors] = useState<Record<number, boolean>>({});
  const [activeResourceTab, setActiveResourceTab] = useState<StudyResourceTab>('IELTS Mock Tests');

  const copy = {
    ...SEED_SITE_SETTINGS.sectionCopy!,
    ...(settings.sectionCopy || {}),
  };
  const theme = {
    ...SEED_SITE_SETTINGS.themeColors!,
    ...(settings.themeColors || {}),
  };
  const stats = {
    ...SEED_SITE_SETTINGS.statsCounters!,
    ...(settings.statsCounters || {}),
  };
  const admission = {
    ...SEED_SITE_SETTINGS.admissionBanner!,
    ...(settings.admissionBanner || {}),
  };

  const primaryAccent = normalizeHexColor(theme.primaryAccent, '#1CAB55');
  const onlineSectionBg = normalizeHexColor(theme.onlineSectionBg, '#071936');
  const onlineAccent = normalizeHexColor(theme.onlineAccent, '#38BDF8');
  const offlineSectionBg = normalizeHexColor(theme.offlineSectionBg, '#1A070B');
  const offlineAccent = normalizeHexColor(theme.offlineAccent, '#FB3748');
  const spotlightColor = normalizeHexColor(theme.spotlightColor, primaryAccent);
  const spotlightEnabled = theme.spotlightEnabled !== false;
  const animationsEnabled = theme.animationsEnabled !== false;

  const onlineHeading = lang === 'bn' ? copy.onlineHeadingBn || f.onlineHeading : copy.onlineHeadingEn || f.onlineHeading;
  const onlineSubheading = lang === 'bn' ? copy.onlineSubBn || f.onlineSubheading : copy.onlineSubEn || f.onlineSubheading;
  const offlineHeading = lang === 'bn' ? copy.offlineHeadingBn || f.offlineHeading : copy.offlineHeadingEn || f.offlineHeading;
  const offlineSubheading = lang === 'bn' ? copy.offlineSubBn || f.offlineSubheading : copy.offlineSubEn || f.offlineSubheading;
  const resourcesHeading =
    lang === 'bn'
      ? copy.resourcesHeadingBn || 'ফ্রি স্টাডি হাব, মক টেস্ট ও লেকচার নোটস'
      : copy.resourcesHeadingEn || 'Free Study Hub, Mock Tests & Lecture Sheets';
  const resourcesSub =
    lang === 'bn'
      ? copy.resourcesSubBn || ''
      : copy.resourcesSubEn || '';
  const teachersHeading =
    lang === 'bn'
      ? copy.teachersHeadingBn || "আলম'স ইংলিশ সেন্টারের অভিজ্ঞ মেন্টর প্যানেল"
      : copy.teachersHeadingEn || 'Learn with Our Dedicated English Faculty';
  const teachersSub = lang === 'bn' ? copy.teachersSubBn || '' : copy.teachersSubEn || '';
  const proofEyebrow = lang === 'bn' ? copy.proofEyebrowBn || p.eyebrow : copy.proofEyebrowEn || p.eyebrow;
  const proofHeading = lang === 'bn' ? copy.proofHeadingBn || p.heading : copy.proofHeadingEn || p.heading;
  const proofSubheading = lang === 'bn' ? copy.proofSubBn || p.subheading : copy.proofSubEn || p.subheading;

  const onlineCards =
    settings.onlineFeatures && settings.onlineFeatures.length > 0
      ? settings.onlineFeatures
      : SEED_SITE_SETTINGS.onlineFeatures!;

  const offlineCards =
    settings.offlineHighlights && settings.offlineHighlights.length > 0
      ? settings.offlineHighlights
      : SEED_SITE_SETTINGS.offlineHighlights!;

  const allStudyResources =
    settings.studyResources && settings.studyResources.length > 0
      ? settings.studyResources
      : SEED_SITE_SETTINGS.studyResources!;

  const activeTabResources = filterStudyResourcesByTab(allStudyResources, activeResourceTab);

  const activeTeachers = (
    settings.teachers && settings.teachers.length > 0
      ? settings.teachers
      : SEED_SITE_SETTINGS.teachers!
  ).filter((t) => t.active);

  const testimonials =
    settings.testimonials && settings.testimonials.length > 0
      ? settings.testimonials
      : SEED_SITE_SETTINGS.testimonials!;

  const ieltsCourse = courses.find((c) => c.category === 'IELTS') || courses[0];
  const grammarCourse =
    courses.find((c) => c.category === 'Grammar & Writing') || courses[2] || courses[0];
  const spokenCourse =
    courses.find((c) => c.category === 'Spoken English') || courses[1] || courses[0];

  const onlineTargets = [ieltsCourse, grammarCourse, spokenCourse];
  const marqueeItems = [...testimonials, ...testimonials];

  const enrollLabel =
    lang === 'bn'
      ? settings.floatingEnrollBn?.trim() || admission.ctaBn || 'এখন ভর্তি হোন'
      : settings.floatingEnrollEn?.trim() || admission.ctaEn || 'Enroll Now';

  return (
    <section className="space-y-12 pb-16">
      {/* Section 4: Online Learning Block */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SpotlightSurface
          spotlightColor={onlineAccent}
          intensityAlpha={0.22}
          enabled={spotlightEnabled}
          style={{
            backgroundImage: `linear-gradient(to bottom, ${onlineSectionBg}, #060B16, #000000)`,
          }}
          className="relative overflow-hidden rounded-[28px] border border-sky-500/20 px-6 sm:px-10 py-12"
          data-testid="online-spotlight-section"
        >
          <div
            aria-hidden="true"
            style={{ backgroundColor: `${onlineAccent}33` }}
            className={`${animationsEnabled ? 'tms-aurora-glow' : ''} pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[620px] h-[240px] rounded-full blur-3xl`}
          />

          <div className="relative text-center max-w-2xl mx-auto">
            <h2
              style={{ color: onlineAccent }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold tracking-tight"
            >
              {onlineHeading}
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-slate-300">{onlineSubheading}</p>
          </div>

          <div className="relative mt-9 grid grid-cols-1 md:grid-cols-3 gap-6">
            {onlineCards.map((card, idx) => {
              const targetCourse = onlineTargets[idx % onlineTargets.length] || courses[0];
              const title = lang === 'bn' ? card.titleBn : card.titleEn;
              const desc = lang === 'bn' ? card.descBn : card.descEn;
              const cta = lang === 'bn' ? card.ctaBn : card.ctaEn;

              const words = title.split(' ');
              const firstWord = words[0];
              const restWords = words.slice(1).join(' ');

              return (
                <motion.div
                  key={card.id}
                  whileHover={animationsEnabled ? { y: -5 } : undefined}
                  transition={{ duration: 0.18 }}
                  className="flex flex-col"
                >
                  <SpotlightSurface
                    spotlightColor={onlineAccent}
                    intensityAlpha={0.28}
                    enabled={spotlightEnabled}
                    className="rounded-2xl"
                  >
                    <button
                      type="button"
                      onClick={() => targetCourse && onOpenCourse(targetCourse)}
                      className="group relative aspect-[16/10] w-full rounded-2xl overflow-hidden border border-white/15 bg-[#080F1E] p-4 flex flex-col justify-between text-left cursor-pointer hover:border-sky-400/50 transition-colors"
                    >
                      {idx % 3 === 0 && (
                        <>
                          <div className="flex items-center justify-between text-[11px] text-rose-300">
                            <span className="font-bold">{card.tag}</span>
                            <PlayCircle className="w-4 h-4 text-rose-400" />
                          </div>
                          <div className="my-auto rounded-xl bg-gradient-to-br from-[#3B0D16] via-[#1B1022] to-[#0B1220] border border-rose-500/30 p-3">
                            <p className="text-xs font-bold text-white">{title}</p>
                            <p className="mt-1 text-[11px] text-slate-300 line-clamp-1">
                              {card.metricBadge}
                            </p>
                          </div>
                          <span className="text-[11px] font-semibold text-emerald-400 inline-flex items-center gap-1">
                            {cta} <ArrowRight className="w-3 h-3" />
                          </span>
                        </>
                      )}

                      {idx % 3 === 1 && (
                        <>
                          <div className="flex items-center justify-between text-[11px] text-sky-300">
                            <span className="font-bold">{card.tag}</span>
                            <CheckCircle2 className="w-4 h-4 text-sky-400" />
                          </div>
                          <div className="my-auto rounded-xl bg-gradient-to-br from-[#0F244D] to-[#0A1328] border border-sky-400/30 p-3 flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-white truncate">{title}</p>
                              <p className="mt-1 text-[11px] text-slate-300">
                                {lang === 'bn' ? 'তাৎক্ষণিক ব্যাখ্যাসহ স্কোর' : 'Instant explanations'}
                              </p>
                            </div>
                            <div className="w-11 h-11 rounded-full border-2 border-sky-400 flex items-center justify-center font-mono text-xs font-bold text-white shrink-0">
                              {card.metricBadge || '92%'}
                            </div>
                          </div>
                          <span className="text-[11px] font-semibold text-emerald-400 inline-flex items-center gap-1">
                            {cta} <ArrowRight className="w-3 h-3" />
                          </span>
                        </>
                      )}

                      {idx % 3 === 2 && (
                        <>
                          <div className="flex items-center justify-between text-[11px] text-amber-300">
                            <span className="font-bold">{card.tag}</span>
                            <Award className="w-4 h-4 text-amber-400" />
                          </div>
                          <div className="my-auto rounded-xl bg-gradient-to-br from-[#0B2D24] to-[#09181A] border border-emerald-400/30 p-3">
                            <p className="text-xs font-bold text-white">{title}</p>
                            <p className="mt-1 text-[11px] font-mono text-emerald-300">
                              ID: {card.metricBadge || 'AEC-2026-1001'}
                            </p>
                          </div>
                          <span className="text-[11px] font-semibold text-emerald-400 inline-flex items-center gap-1">
                            {cta} <ArrowRight className="w-3 h-3" />
                          </span>
                        </>
                      )}
                    </button>
                  </SpotlightSurface>

                  <h3 className="mt-4 text-lg font-extrabold italic tracking-tight text-white">
                    <span className="bg-gradient-to-r from-[#F472B6] via-[#C084FC] to-[#60A5FA] bg-clip-text text-transparent">
                      {firstWord}
                    </span>{' '}
                    <span>{restWords}</span>
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {desc}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </SpotlightSurface>
      </div>

      {/* Section 5: 10MS-Style Interactive Tabbed Study Hub (Mock Tests, Phrasebooks, Notes, Worksheets) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SpotlightSurface
          spotlightColor={spotlightColor}
          intensityAlpha={0.22}
          enabled={spotlightEnabled}
          className="relative overflow-hidden rounded-[28px] border border-emerald-500/20 bg-gradient-to-b from-[#07150F] via-[#06090F] to-[#000000] px-6 sm:px-10 py-12"
          data-testid="study-hub-section"
        >
          <div className="relative text-center max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
              <BookOpenCheck className="w-4 h-4" />
              <span>{lang === 'bn' ? 'ফ্রি প্র্যাকটিস ও স্টাডি ম্যাটেরিয়াল' : 'Interactive Study Resources'}</span>
            </div>
            <h2 className="mt-2 text-2xl sm:text-3xl lg:text-[34px] font-extrabold text-white tracking-tight">
              {resourcesHeading}
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-slate-300">{resourcesSub}</p>
          </div>

          <div
            role="tablist"
            aria-label="Study resource tabs"
            className="mt-7 flex flex-wrap justify-center gap-2"
          >
            {STUDY_RESOURCE_TABS.map((tab) => {
              const active = activeResourceTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveResourceTab(tab)}
                  style={{
                    backgroundColor: active ? primaryAccent : 'rgba(255, 255, 255, 0.05)',
                    borderColor: active ? primaryAccent : 'rgba(255, 255, 255, 0.16)',
                    color: active ? '#FFFFFF' : '#CBD5E1',
                  }}
                  className={`px-4 py-2 rounded-full text-xs font-bold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'shadow-lg' : 'hover:text-white'
                  }`}
                >
                  {lang === 'bn' ? RESOURCE_TAB_BN[tab] : tab}
                </button>
              );
            })}
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            {activeTabResources.map((item) => {
              const title = lang === 'bn' ? item.titleBn : item.titleEn;
              const desc = lang === 'bn' ? item.descBn : item.descEn;
              const cta = lang === 'bn' ? item.ctaBn : item.ctaEn;
              const matchedCourse =
                courses.find((c) => c.category === item.category) || courses[0];

              return (
                <motion.div
                  key={item.id}
                  whileHover={animationsEnabled ? { y: -4 } : undefined}
                  transition={{ duration: 0.18 }}
                >
                  <SpotlightSurface
                    spotlightColor={primaryAccent}
                    intensityAlpha={0.28}
                    enabled={spotlightEnabled}
                    className="h-full rounded-2xl border border-white/10 bg-[#0A1018]/90 overflow-hidden hover:border-emerald-400/50 transition-colors"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-5 h-full">
                      <div className="sm:col-span-2 aspect-[16/10] sm:aspect-auto bg-slate-900 overflow-hidden relative">
                        <img
                          src={item.imageUrl}
                          alt={title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <span
                          style={{ backgroundColor: primaryAccent }}
                          className="absolute top-3 left-3 px-2.5 py-1 rounded-md text-[10px] font-bold text-white shadow"
                        >
                          {item.metaBadge}
                        </span>
                      </div>
                      <div className="sm:col-span-3 p-5 flex flex-col justify-between">
                        <div>
                          <h3 className="text-base font-extrabold text-white leading-snug">
                            {title}
                          </h3>
                          <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                            {desc}
                          </p>
                        </div>
                        <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                          <span className="text-[11px] font-semibold text-emerald-400">
                            {item.category}
                          </span>
                          <button
                            type="button"
                            onClick={() => matchedCourse && onOpenCourse(matchedCourse)}
                            style={{ backgroundColor: primaryAccent }}
                            className={`${animationsEnabled ? 'aec-light-sweep' : ''} px-4 py-1.5 rounded-full text-xs font-bold text-white inline-flex items-center gap-1.5 hover:opacity-95 cursor-pointer`}
                          >
                            <span>{cta}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </SpotlightSurface>
                </motion.div>
              );
            })}
          </div>
        </SpotlightSurface>
      </div>

      {/* Section 6: Interactive Offline Classroom Block */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SpotlightSurface
          spotlightColor={offlineAccent}
          intensityAlpha={0.22}
          enabled={spotlightEnabled}
          style={{
            backgroundImage: `linear-gradient(to bottom, ${offlineSectionBg}, #0B0608, #000000)`,
          }}
          className="relative overflow-hidden rounded-[28px] border border-rose-500/20 px-6 sm:px-10 py-12"
          data-testid="offline-spotlight-section"
        >
          <div
            aria-hidden="true"
            style={{ backgroundColor: `${offlineAccent}33` }}
            className={`${animationsEnabled ? 'tms-aurora-glow' : ''} pointer-events-none absolute -top-24 right-12 w-[480px] h-[220px] rounded-full blur-3xl`}
          />

          <div className="relative text-center max-w-2xl mx-auto">
            <h2
              style={{ color: offlineAccent }}
              className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold tracking-tight"
            >
              {offlineHeading}
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-slate-300">{offlineSubheading}</p>
          </div>

          <div className="relative mt-9 grid grid-cols-1 md:grid-cols-3 gap-6">
            {offlineCards.map((card, idx) => {
              const title = lang === 'bn' ? card.titleBn : card.titleEn;
              const desc = lang === 'bn' ? card.descBn : card.descEn;
              const failed = Boolean(offlineErrors[idx]);
              return (
                <motion.div
                  key={card.id}
                  whileHover={animationsEnabled ? { y: -4 } : undefined}
                  transition={{ duration: 0.18 }}
                  className="flex flex-col"
                >
                  <SpotlightSurface
                    spotlightColor={offlineAccent}
                    intensityAlpha={0.28}
                    enabled={spotlightEnabled}
                    className="rounded-2xl border border-rose-500/25 bg-[#160B0F] p-3"
                  >
                    <div className="aspect-[16/10] w-full rounded-xl overflow-hidden bg-[#12080B]">
                      {card.imageUrl && !failed ? (
                        <img
                          src={card.imageUrl}
                          alt={title}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setOfflineErrors((prev) => ({ ...prev, [idx]: true }))
                          }
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center p-4 text-center text-sm font-bold text-rose-200">
                          {title}
                        </div>
                      )}
                    </div>
                    <h3 className="mt-4 text-lg font-extrabold text-white">
                      {title}
                    </h3>
                    <p className="mt-1.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {desc}
                    </p>
                  </SpotlightSurface>
                </motion.div>
              );
            })}
          </div>
        </SpotlightSurface>
      </div>

      {/* Section 7: Meet Our Top Mentors (10MS Faculty Showcase with Animated Counters) */}
      {activeTeachers.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <SpotlightSurface
            spotlightColor={spotlightColor}
            intensityAlpha={0.2}
            enabled={spotlightEnabled}
            className="rounded-[28px] border border-white/10 bg-[#070B14] px-6 sm:px-10 py-12"
            data-testid="mentors-spotlight-section"
          >
            <div className="text-center max-w-2xl mx-auto">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400">
                <GraduationCap className="w-4 h-4" />
                <span>{lang === 'bn' ? 'মেন্টর প্যানেল' : 'Expert Instructors'}</span>
              </div>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                {teachersHeading}
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-slate-300">{teachersSub}</p>
            </div>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {activeTeachers.map((teacher) => {
                const matchedCourse =
                  courses.find((c) => c.category === teacher.specialty) || courses[0];
                return (
                  <motion.div
                    key={teacher.id}
                    whileHover={animationsEnabled ? { y: -5 } : undefined}
                    transition={{ duration: 0.18 }}
                  >
                    <SpotlightSurface
                      spotlightColor="#F59E0B"
                      intensityAlpha={0.26}
                      enabled={spotlightEnabled}
                      className="h-full rounded-2xl border border-white/10 bg-[#0B1222] overflow-hidden flex flex-col justify-between"
                    >
                      <div>
                        <div className="aspect-[4/3] w-full overflow-hidden bg-slate-900 relative">
                          <img
                            src={teacher.imageUrl}
                            alt={teacher.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover object-top"
                          />
                          <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/75 border border-amber-400/40 text-amber-300 text-[11px] font-bold inline-flex items-center gap-1">
                            <Star className="w-3 h-3 fill-amber-300" />
                            {toLocalizedDigits(teacher.rating.toFixed(1), lang)}
                          </span>
                        </div>
                        <div className="p-4">
                          <span className="inline-block px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[10px] font-bold">
                            {teacher.specialty}
                          </span>
                          <h3 className="mt-2 text-base font-extrabold text-white">
                            {teacher.name}
                          </h3>
                          <p className="mt-0.5 text-xs text-slate-400 line-clamp-2">
                            {teacher.title}
                          </p>
                        </div>
                      </div>

                      <div className="px-4 py-3 border-t border-white/10 flex items-center justify-between text-xs">
                        <span className="font-mono font-bold text-amber-300 tabular-nums">
                          <AnimatedCounter
                            value={teacher.studentsCount}
                            suffix="+"
                            lang={lang}
                            enabled={animationsEnabled}
                          />{' '}
                          <span className="text-[11px] font-sans font-normal text-slate-400">
                            {lang === 'bn' ? 'শিক্ষার্থী' : 'learners'}
                          </span>
                        </span>
                        {matchedCourse && (
                          <button
                            type="button"
                            onClick={() => onOpenCourse(matchedCourse)}
                            className="text-emerald-400 hover:underline font-semibold cursor-pointer"
                          >
                            {lang === 'bn' ? 'কোর্স দেখুন →' : 'Courses →'}
                          </button>
                        )}
                      </div>
                    </SpotlightSurface>
                  </motion.div>
                );
              })}
            </div>
          </SpotlightSurface>
        </div>
      )}

      {/* Section 8: Student Outcomes with Animated Counting Numbers + Testimonial Marquee */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <SpotlightSurface
          spotlightColor={spotlightColor}
          intensityAlpha={0.22}
          enabled={spotlightEnabled}
          className="bg-[#0A0B10] border border-white/10 rounded-[28px] p-6 sm:p-8"
          data-testid="outcomes-spotlight-section"
        >
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
            <div className="max-w-xl">
              <p style={{ color: primaryAccent }} className="text-xs font-semibold">
                {proofEyebrow}
              </p>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                {proofHeading}
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
                {proofSubheading}
              </p>
            </div>

            <div
              data-testid="home-animated-stats"
              className="grid grid-cols-2 sm:grid-cols-4 gap-5 sm:gap-7 shrink-0"
            >
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-white font-mono tabular-nums">
                  <AnimatedCounter
                    value={stats.activeLearners}
                    suffix="+"
                    lang={lang}
                    enabled={animationsEnabled}
                  />
                </p>
                <p className="text-xs text-slate-400">{p.statLearnersLabel}</p>
              </div>

              <div>
                <p
                  style={{ color: primaryAccent }}
                  className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums"
                >
                  <AnimatedCounter
                    value={stats.ratingScore}
                    decimals={1}
                    suffix={lang === 'bn' ? ' / ৫' : ' / 5'}
                    lang={lang}
                    enabled={animationsEnabled}
                  />
                </p>
                <p className="text-xs text-slate-400">{p.statRatingLabel}</p>
              </div>

              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-amber-400 font-mono tabular-nums">
                  <AnimatedCounter
                    value={stats.successRatePercent}
                    suffix="%"
                    lang={lang}
                    enabled={animationsEnabled}
                  />
                </p>
                <p className="text-xs text-slate-400">
                  {lang === 'bn' ? 'সাফল্যের হার' : 'Success Rate'}
                </p>
              </div>

              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-sky-400 font-mono tabular-nums">
                  <AnimatedCounter
                    value={stats.campusBranches}
                    lang={lang}
                    enabled={animationsEnabled}
                  />
                </p>
                <p className="text-xs text-slate-400">
                  {lang === 'bn' ? 'ক্যাম্পাস ও স্টুডিও' : 'Campuses & Studio'}
                </p>
              </div>
            </div>
          </div>
        </SpotlightSurface>

        <div className="tms-marquee-wrapper overflow-hidden rounded-2xl">
          <div className={animationsEnabled ? 'tms-marquee-track gap-5' : 'flex gap-5 overflow-x-auto'}>
            {marqueeItems.map((item, idx) => {
              const quote = lang === 'bn' ? item.quoteBn : item.quoteEn;
              const name = lang === 'bn' ? item.nameBn : item.nameEn;
              const role = lang === 'bn' ? item.roleBn : item.roleEn;
              return (
                <SpotlightSurface
                  key={`${item.id}-${idx}`}
                  spotlightColor={spotlightColor}
                  intensityAlpha={0.24}
                  enabled={spotlightEnabled}
                  className="w-[330px] sm:w-[390px] shrink-0 bg-[#0A0B10] border border-white/10 rounded-2xl p-6"
                >
                  <blockquote className="h-full flex flex-col justify-between">
                    <div>
                      <MessageSquareQuote
                        style={{ color: primaryAccent }}
                        className="w-5 h-5 mb-3"
                      />
                      <p className="text-sm text-slate-200 leading-relaxed">
                        &ldquo;{quote}&rdquo;
                      </p>
                    </div>
                    <footer className="mt-4 pt-3 border-t border-white/10 text-xs">
                      <p className="font-bold text-white">{name}</p>
                      <p className="text-slate-400">{role}</p>
                    </footer>
                  </blockquote>
                </SpotlightSurface>
              );
            })}
          </div>
        </div>
      </div>

      {/* Section 9: Final Admission CTA Banner with Classroom Photo & Bobbing "এখন ভর্তি হোন" Button */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SpotlightSurface
          spotlightColor={spotlightColor}
          intensityAlpha={0.28}
          enabled={spotlightEnabled}
          className="relative overflow-hidden rounded-[28px] border border-emerald-400/25 bg-[#07110C]"
          data-testid="admission-banner-section"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 p-8 sm:p-10">
              <span className="inline-block px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300 text-xs font-bold">
                {lang === 'bn' ? admission.badgeBn : admission.badgeEn}
              </span>
              <h2 className="mt-4 text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                {lang === 'bn' ? admission.headlineBn : admission.headlineEn}
              </h2>
              <p className="mt-2.5 text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xl">
                {lang === 'bn' ? admission.subBn : admission.subEn}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <BobbingEnrollButton
                  label={enrollLabel}
                  onClick={onEnrollNow}
                  accentColor={primaryAccent}
                  animated={animationsEnabled}
                  testId="banner-bobbing-enroll-btn"
                />
              </div>
            </div>
            <div className="lg:col-span-5 h-60 lg:h-full min-h-[260px] relative overflow-hidden">
              <img
                src={admission.imageUrl}
                alt={lang === 'bn' ? admission.headlineBn : admission.headlineEn}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-[#07110C] via-[#07110C]/30 to-transparent lg:block hidden"
              />
            </div>
          </div>
        </SpotlightSurface>
      </div>
    </section>
  );
}
