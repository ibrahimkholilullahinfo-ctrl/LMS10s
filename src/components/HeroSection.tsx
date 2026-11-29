import { ArrowRight, BookOpen, GraduationCap, Headphones, Mic, PenTool, Sparkles, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import type { CourseCategory, SiteSettings } from '../types/lms';
import { SEED_SITE_SETTINGS } from '../data/seedCatalog';
import { CosmicStarfieldCanvas } from './CosmicStarfieldCanvas';
import { BobbingEnrollButton, SpotlightSurface } from './SpotlightSurface';
import { UI_COPY, type AppLanguage } from '../i18n/translations';
import { normalizeHexColor } from '../utils/lmsLogic';

interface HeroSectionProps {
  settings: SiteSettings;
  onSelectCategory: (category: CourseCategory) => void;
  onExploreCourses: () => void;
  onEnrollNow: () => void;
  lang: AppLanguage;
}

function getCategoryIcon(category: CourseCategory) {
  switch (category) {
    case 'IELTS':
      return <GraduationCap className="w-7 h-7 text-white drop-shadow" />;
    case 'Spoken English':
      return <Mic className="w-7 h-7 text-white drop-shadow" />;
    case 'Grammar & Writing':
      return <PenTool className="w-7 h-7 text-white drop-shadow" />;
    case 'Academic (SSC/HSC)':
      return <BookOpen className="w-7 h-7 text-white drop-shadow" />;
    case 'Kids English':
      return <Sparkles className="w-7 h-7 text-white drop-shadow" />;
    case 'Business English':
    default:
      return <Headphones className="w-7 h-7 text-white drop-shadow" />;
  }
}

export function HeroSection({
  settings,
  onSelectCategory,
  onExploreCourses,
  onEnrollNow,
  lang,
}: HeroSectionProps) {
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const t = UI_COPY[lang].hero;

  const theme = {
    ...SEED_SITE_SETTINGS.themeColors!,
    ...(settings.themeColors || {}),
  };
  const primaryAccent = normalizeHexColor(theme.primaryAccent, '#1CAB55');
  const bannerFrom = normalizeHexColor(theme.bannerFrom, '#58070E');
  const bannerVia = normalizeHexColor(theme.bannerVia, '#9E0B18');
  const heroGlowColor = normalizeHexColor(theme.heroGlowColor, '#EF4444');
  const spotlightColor = normalizeHexColor(theme.spotlightColor, heroGlowColor);
  const spotlightEnabled = theme.spotlightEnabled !== false;
  const pageBg = normalizeHexColor(theme.pageBg, '#000000');
  const animationsEnabled = theme.animationsEnabled !== false;

  const announcementText =
    lang === 'bn'
      ? settings.announcementTextBn?.trim() || t.defaultAnnouncement
      : settings.announcementText?.trim() || t.defaultAnnouncement;

  const announcementCta =
    lang === 'bn'
      ? settings.announcementCtaBn?.trim() || t.defaultAnnouncementCta
      : settings.announcementCta?.trim() || t.defaultAnnouncementCta;

  const headline =
    lang === 'bn'
      ? settings.heroHeadlineBn?.trim() || t.defaultHeadline
      : settings.heroHeadline?.trim() || t.defaultHeadline;

  const subheadline =
    lang === 'bn'
      ? settings.heroSubheadlineBn?.trim() || t.defaultSubheadline
      : settings.heroSubheadline?.trim() || t.defaultSubheadline;

  const exploreCta =
    lang === 'bn'
      ? settings.heroExploreCtaBn?.trim() || t.exploreCta
      : settings.heroExploreCtaEn?.trim() || t.exploreCta;

  const floatingEnrollLabel =
    lang === 'bn'
      ? settings.floatingEnrollBn?.trim() || 'এখন ভর্তি হোন'
      : settings.floatingEnrollEn?.trim() || 'Enroll Now';
  const showBobbingEnroll = settings.floatingEnrollActive !== false;

  const tracks =
    settings.heroTracks && settings.heroTracks.length > 0
      ? settings.heroTracks
      : SEED_SITE_SETTINGS.heroTracks!;

  return (
    <section style={{ backgroundColor: pageBg }} className="relative overflow-hidden text-white">
      {/* Admin-Controlled Textured Promo Strip */}
      {settings.announcementActive && announcementText && !bannerDismissed && (
        <div
          style={{
            backgroundImage: `linear-gradient(to right, ${bannerFrom}, ${bannerVia}, ${bannerFrom})`,
          }}
          className="border-b border-white/15 relative z-20"
        >
          <div className="max-w-7xl mx-auto px-3 sm:px-6 py-1.5 sm:py-2.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 pr-9">
            <p className="text-[11px] sm:text-sm font-bold text-white text-center leading-snug">
              {announcementText}
            </p>
            {announcementCta && (
              <button
                type="button"
                onClick={onExploreCourses}
                style={{ backgroundColor: primaryAccent }}
                className={`${animationsEnabled ? 'aec-light-sweep' : ''} px-3 py-0.5 sm:px-3.5 sm:py-1 hover:opacity-90 text-white text-[11px] sm:text-xs font-extrabold rounded-md transition-opacity whitespace-nowrap shrink-0 cursor-pointer shadow-sm`}
              >
                {announcementCta}
              </button>
            )}
            <span className="hidden md:inline text-xs font-mono font-bold text-white bg-[#DC2626] px-2.5 py-1 rounded">
              {t.codeLabel} {settings.featuredCouponCode || 'ALOM20'}
            </span>
          </div>
          <button
            type="button"
            aria-label="Close banner"
            onClick={() => setBannerDismissed(true)}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-rose-200 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Cosmic Horizon Hero with Interactive Mouse Spotlight */}
      <SpotlightSurface
        spotlightColor={spotlightColor}
        intensityAlpha={0.22}
        enabled={spotlightEnabled}
        style={{ backgroundColor: pageBg }}
        className="relative pt-14 pb-16 sm:pt-16 sm:pb-20 overflow-hidden"
        data-testid="hero-spotlight-section"
      >
        <CosmicStarfieldCanvas
          glowColorHex={heroGlowColor}
          animationsEnabled={animationsEnabled}
        />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 text-center">
          <motion.h1
            initial={animationsEnabled ? { opacity: 0.9, y: 10 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: animationsEnabled ? 0.4 : 0 }}
            className="text-4xl sm:text-5xl lg:text-[64px] font-extrabold tracking-tight leading-[1.15] bg-gradient-to-r from-[#FDE68A] via-[#F9A8D4] to-[#BAE6FD] bg-clip-text text-transparent text-balance max-w-4xl mx-auto drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)]"
          >
            {headline}
          </motion.h1>

          <motion.p
            initial={animationsEnabled ? { opacity: 0.9, y: 8 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: animationsEnabled ? 0.45 : 0 }}
            className="mt-3 text-sm sm:text-lg font-medium text-white/95 max-w-2xl mx-auto leading-relaxed"
          >
            {subheadline}
          </motion.p>

          {/* Dynamic Cosmic Track Row */}
          <div className="mt-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 max-w-5xl mx-auto items-start">
            {tracks.map((track, idx) => {
              const title = lang === 'bn' ? track.titleBn : track.titleEn;
              const statusTag = lang === 'bn' ? track.statusTagBn : track.statusTagEn;
              const tileFrom = normalizeHexColor(track.colorFrom, '#38BDF8');
              const tileTo = normalizeHexColor(track.colorTo, '#2563EB');

              return (
                <motion.div
                  key={track.id}
                  initial={animationsEnabled ? { opacity: 0.92, y: 12 } : false}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: animationsEnabled ? 0.35 : 0, delay: animationsEnabled ? idx * 0.04 : 0 }}
                  whileHover={animationsEnabled ? { y: -6, scale: 1.02 } : undefined}
                  className="flex flex-col items-center"
                >
                  <SpotlightSurface
                    spotlightColor={tileFrom}
                    intensityAlpha={0.28}
                    enabled={spotlightEnabled}
                    className={`w-full rounded-2xl ${
                      track.highlighted
                        ? `p-[1.5px] bg-gradient-to-b from-[#FBBF24] via-[#F97316] to-[#DC2626] ${
                            animationsEnabled ? 'tms-featured-card-glow' : ''
                          }`
                        : 'p-[1px] bg-white/15 hover:bg-white/30 transition-colors'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSelectCategory(track.category);
                        onExploreCourses();
                      }}
                      className="w-full rounded-[15px] p-3.5 bg-[#0C0B0F]/95 hover:bg-[#131118] flex flex-col items-center cursor-pointer transition-colors"
                    >
                      <div
                        style={{
                          backgroundImage: `linear-gradient(to bottom right, ${tileFrom}, ${tileTo})`,
                        }}
                        className="relative w-full aspect-square max-w-[104px] rounded-2xl flex flex-col items-center justify-center p-2 shadow-lg overflow-hidden"
                      >
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.32),transparent_62%)]"
                        />
                        <div className="relative flex flex-col items-center">
                          {getCategoryIcon(track.category)}
                          <span className="mt-1.5 text-sm font-black tracking-wider text-white font-display drop-shadow">
                            {track.badge}
                          </span>
                        </div>
                      </div>
                      <p className="mt-3 text-sm font-bold text-white whitespace-nowrap truncate max-w-full">
                        {title}
                      </p>
                    </button>
                  </SpotlightSurface>

                  {statusTag && (
                    <div className="flex flex-col items-center">
                      <span
                        aria-hidden="true"
                        className="w-px h-3 bg-gradient-to-b from-amber-400 to-red-500"
                      />
                      <div
                        className={`${
                          animationsEnabled ? 'aec-bob-float aec-light-sweep' : ''
                        } px-3.5 py-1.5 rounded-full bg-gradient-to-b from-[#A31616] to-[#7C2D12] border border-amber-400/60 text-[11px] font-semibold text-amber-50 leading-tight shadow-md`}
                      >
                        {statusTag}
                      </div>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            {showBobbingEnroll && (
              <BobbingEnrollButton
                label={floatingEnrollLabel}
                onClick={onEnrollNow}
                accentColor={primaryAccent}
                animated={animationsEnabled}
                testId="hero-bobbing-enroll-btn"
              />
            )}

            <motion.button
              type="button"
              whileHover={animationsEnabled ? { scale: 1.04 } : undefined}
              whileTap={animationsEnabled ? { scale: 0.97 } : undefined}
              onClick={onExploreCourses}
              style={{
                borderColor: `${primaryAccent}88`,
              }}
              className="px-6 py-3 bg-white/10 hover:bg-white/15 border text-white text-xs sm:text-sm font-semibold rounded-full inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <span>{exploreCta}</span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </div>
        </div>
      </SpotlightSurface>
    </section>
  );
}
