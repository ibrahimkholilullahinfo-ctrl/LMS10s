import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Palette,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type {
  AdmissionBannerConfig,
  CampusItem,
  CourseCategory,
  HeroTrackItem,
  OfflineHighlightItem,
  OfflineProgramItem,
  OnlineFeatureItem,
  SiteSettings,
  StudyResourceItem,
  StudyResourceTab,
  TestimonialItem,
  ThemeColorsSettings,
} from '../types/lms';
import { SEED_SITE_SETTINGS } from '../data/seedCatalog';
import {
  COURSE_CATEGORIES,
  normalizeHexColor,
  STUDY_RESOURCE_TABS,
} from '../utils/lmsLogic';

interface AdminWebsiteCmsTabProps {
  mode: 'website' | 'colors';
  isDark: boolean;
  siteSettings: SiteSettings;
  onSaveSiteSettings: (next: SiteSettings) => Promise<void>;
  onNotify: (msg: string) => void;
}

type WebsiteSectionTab =
  | 'hero'
  | 'tracks'
  | 'campuses'
  | 'features'
  | 'resources'
  | 'banner'
  | 'stats'
  | 'testimonials'
  | 'footer';

const IMAGE_OPTIONS = [
  { label: 'Hero Studio Classroom', url: '/src/assets/images/hero_aloms_english_1795966049002.jpg' },
  { label: 'IELTS Mastery Desk', url: '/src/assets/images/course_ielts_mastery_1795966048880.jpg' },
  { label: 'Spoken English Studio', url: '/src/assets/images/course_spoken_english_1795966048554.jpg' },
  { label: 'Grammar & Writing Desk', url: '/src/assets/images/course_grammar_writing_1795966049746.jpg' },
  { label: 'Kids Phonics Desk', url: '/src/assets/images/course_kids_english_1795966049784.jpg' },
  { label: 'Teacher Mentor Studio', url: '/src/assets/images/teacher_mentor_studio_1795970287988.jpg' },
  { label: 'Study Notes & Mock Tests', url: '/src/assets/images/study_notes_mocktest_1795970288489.jpg' },
  { label: 'Smart English Classroom', url: '/src/assets/images/smart_english_classroom_1795970288741.jpg' },
];

const COLOR_PRESETS: Array<{ name: string; desc: string; theme: ThemeColorsSettings }> = [
  {
    name: '10MS Classic Cosmic',
    desc: 'Deep pitch-black space, crimson horizon glow, and signature emerald CTA',
    theme: { ...SEED_SITE_SETTINGS.themeColors! },
  },
  {
    name: 'Royal Sapphire',
    desc: 'Midnight navy cosmos with electric cobalt planetary corona and sky accents',
    theme: {
      primaryAccent: '#2563EB',
      bannerFrom: '#0F172A',
      bannerVia: '#1D4ED8',
      heroGlowColor: '#3B82F6',
      pageBg: '#020617',
      centersBg: '#081229',
      centersGlow: '#1D4ED8',
      catalogBg: '#050E24',
      catalogGlow: '#0284C7',
      onlineSectionBg: '#0B1E46',
      onlineAccent: '#38BDF8',
      offlineSectionBg: '#111827',
      offlineAccent: '#60A5FA',
      footerBg: '#020617',
      navbarBg: '#FFFFFF',
      navbarText: '#0F172A',
      spotlightEnabled: true,
      spotlightColor: '#3B82F6',
      animationsEnabled: true,
    },
  },
  {
    name: 'Emerald Pro',
    desc: 'Lush forest emerald cosmos with teal horizon aura and jade highlights',
    theme: {
      primaryAccent: '#10B981',
      bannerFrom: '#064E3B',
      bannerVia: '#047857',
      heroGlowColor: '#10B981',
      pageBg: '#020B08',
      centersBg: '#051A13',
      centersGlow: '#059669',
      catalogBg: '#041710',
      catalogGlow: '#10B981',
      onlineSectionBg: '#06241E',
      onlineAccent: '#34D399',
      offlineSectionBg: '#0B1D17',
      offlineAccent: '#2DD4BF',
      footerBg: '#020B08',
      navbarBg: '#FFFFFF',
      navbarText: '#064E3B',
      spotlightEnabled: true,
      spotlightColor: '#10B981',
      animationsEnabled: true,
    },
  },
  {
    name: 'Crimson Gold',
    desc: 'Warm obsidian backdrop with amber-orange accents and sunset horizon arc',
    theme: {
      primaryAccent: '#F97316',
      bannerFrom: '#7C2D12',
      bannerVia: '#EA580C',
      heroGlowColor: '#F59E0B',
      pageBg: '#070504',
      centersBg: '#140B06',
      centersGlow: '#EA580C',
      catalogBg: '#0E0A06',
      catalogGlow: '#D97706',
      onlineSectionBg: '#161124',
      onlineAccent: '#FBBF24',
      offlineSectionBg: '#1B0A08',
      offlineAccent: '#FB923C',
      footerBg: '#070504',
      navbarBg: '#FFFFFF',
      navbarText: '#1C1917',
      spotlightEnabled: true,
      spotlightColor: '#F59E0B',
      animationsEnabled: true,
    },
  },
];

function swapArrayItems<T>(arr: T[], idx: number, dir: -1 | 1): T[] {
  const next = [...arr];
  const target = idx + dir;
  if (target < 0 || target >= next.length) return next;
  const tmp = next[idx];
  next[idx] = next[target];
  next[target] = tmp;
  return next;
}

export function AdminWebsiteCmsTab({
  mode,
  isDark,
  siteSettings,
  onSaveSiteSettings,
  onNotify,
}: AdminWebsiteCmsTabProps) {
  const [subTab, setSubTab] = useState<WebsiteSectionTab>('hero');
  const [saving, setSaving] = useState(false);

  const mergeWithSeed = (src: SiteSettings): SiteSettings => ({
    ...SEED_SITE_SETTINGS,
    ...src,
    themeColors: {
      ...SEED_SITE_SETTINGS.themeColors!,
      ...(src.themeColors || {}),
    },
    sectionCopy: {
      ...SEED_SITE_SETTINGS.sectionCopy!,
      ...(src.sectionCopy || {}),
    },
    statsCounters: {
      ...SEED_SITE_SETTINGS.statsCounters!,
      ...(src.statsCounters || {}),
    },
    admissionBanner: {
      ...SEED_SITE_SETTINGS.admissionBanner!,
      ...(src.admissionBanner || {}),
    },
    heroTracks: src.heroTracks ? [...src.heroTracks] : [...SEED_SITE_SETTINGS.heroTracks!],
    campuses: src.campuses ? [...src.campuses] : [...SEED_SITE_SETTINGS.campuses!],
    offlinePrograms: src.offlinePrograms
      ? [...src.offlinePrograms]
      : [...SEED_SITE_SETTINGS.offlinePrograms!],
    onlineFeatures: src.onlineFeatures
      ? [...src.onlineFeatures]
      : [...SEED_SITE_SETTINGS.onlineFeatures!],
    offlineHighlights: src.offlineHighlights
      ? [...src.offlineHighlights]
      : [...SEED_SITE_SETTINGS.offlineHighlights!],
    studyResources: src.studyResources
      ? [...src.studyResources]
      : [...SEED_SITE_SETTINGS.studyResources!],
    testimonials: src.testimonials
      ? [...src.testimonials]
      : [...SEED_SITE_SETTINGS.testimonials!],
    teachers: src.teachers ? [...src.teachers] : [...SEED_SITE_SETTINGS.teachers!],
  });

  const [draft, setDraft] = useState<SiteSettings>(() => mergeWithSeed(siteSettings));

  useEffect(() => {
    setDraft(mergeWithSeed(siteSettings));
  }, [siteSettings]);

  const cardBg = isDark
    ? 'bg-[#0B1228]/90 border-white/10 text-slate-100'
    : 'bg-white border-slate-200 text-slate-900 shadow-sm';
  const subCardBg = isDark
    ? 'bg-[#060B1A] border-white/10'
    : 'bg-slate-50 border-slate-200';
  const inputCls = isDark
    ? 'w-full h-9 px-3 rounded-lg bg-[#050914] border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400'
    : 'w-full h-9 px-3 rounded-lg bg-white border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-orange-500';
  const textareaCls = isDark
    ? 'w-full p-2.5 rounded-lg bg-[#050914] border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400'
    : 'w-full p-2.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-orange-500';
  const labelCls = isDark
    ? 'block text-[11px] font-semibold text-slate-300 mb-1'
    : 'block text-[11px] font-semibold text-slate-700 mb-1';

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSaveSiteSettings(draft);
      onNotify(
        mode === 'colors'
          ? 'Theme colors & animation preferences published to homepage!'
          : 'Homepage CMS content saved & published live!'
      );
    } finally {
      setSaving(false);
    }
  };

  if (mode === 'colors') {
    const theme = draft.themeColors || SEED_SITE_SETTINGS.themeColors!;
    const setColorField = (key: keyof ThemeColorsSettings, value: string | boolean) => {
      setDraft((prev) => ({
        ...prev,
        themeColors: {
          ...SEED_SITE_SETTINGS.themeColors!,
          ...(prev.themeColors || {}),
          [key]: value,
        },
      }));
    };

    const colorFields: Array<{ key: keyof ThemeColorsSettings; label: string; desc: string }> = [
      { key: 'primaryAccent', label: 'Primary Brand Accent & CTA', desc: 'Buttons, active tabs, badges & hotline' },
      { key: 'heroGlowColor', label: 'Hero Planetary Horizon Glow', desc: 'Animated starfield dome & rim aura' },
      { key: 'bannerFrom', label: 'Promo Strip Edge Color', desc: 'Top announcement gradient edges' },
      { key: 'bannerVia', label: 'Promo Strip Center Color', desc: 'Top announcement gradient center' },
      { key: 'pageBg', label: 'Global Page Background', desc: 'Main outer storefront backdrop' },
      { key: 'centersBg', label: 'Offline Centers Card Background', desc: 'Section 2 container surface' },
      { key: 'centersGlow', label: 'Offline Centers Aura Glow', desc: 'Corner radial spotlight in Section 2' },
      { key: 'catalogBg', label: 'Course Catalog Card Background', desc: 'Section 3 container surface' },
      { key: 'catalogGlow', label: 'Course Catalog Aura Glow', desc: 'Corner radial spotlight in Section 3' },
      { key: 'onlineSectionBg', label: 'Online Learning Section Top', desc: 'Section 4 top gradient backdrop' },
      { key: 'onlineAccent', label: 'Online Learning Heading Accent', desc: 'Section 4 heading & glow tint' },
      { key: 'offlineSectionBg', label: 'Offline Classroom Section Top', desc: 'Section 5 top gradient backdrop' },
      { key: 'offlineAccent', label: 'Offline Classroom Accent', desc: 'Section 5 heading & glow tint' },
      { key: 'navbarBg', label: 'Top Navbar Background', desc: 'Sticky navigation header surface' },
      { key: 'navbarText', label: 'Top Navbar Text Color', desc: 'Header links & brand title' },
      { key: 'spotlightColor', label: 'Mouse Hover Spotlight Glow', desc: 'Radial cursor light effect across sections' },
      { key: 'footerBg', label: 'Footer Background', desc: 'Bottom 4-column footer surface' },
    ];

    return (
      <div className="space-y-6">
        <div className={`border rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 ${cardBg}`}>
          <div>
            <h2 className="text-base font-extrabold flex items-center gap-2">
              <Palette className="w-5 h-5 text-amber-400" />
              <span>Color Management &amp; Storefront Theme Studio</span>
            </h2>
            <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              Customize every color, planetary glow, gradient strip, navbar/footer surface, and motion toggle on the home page.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() =>
                setDraft((prev) => ({
                  ...prev,
                  themeColors: { ...SEED_SITE_SETTINGS.themeColors! },
                }))
              }
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 border cursor-pointer ${
                isDark
                  ? 'border-white/15 bg-white/5 hover:bg-white/10 text-slate-200'
                  : 'border-slate-200 bg-slate-100 hover:bg-slate-200 text-slate-800'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Defaults</span>
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-amber-500 to-orange-600 hover:opacity-95 inline-flex items-center gap-1.5 shadow-lg shadow-orange-500/20 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Publishing...' : 'Publish Theme Live'}</span>
            </button>
          </div>
        </div>

        {/* Live Storefront Theme Preview */}
        <div
          style={{ backgroundColor: normalizeHexColor(theme.pageBg, '#000000') }}
          className="rounded-2xl border border-white/15 p-5 text-white overflow-hidden relative"
        >
          <div
            style={{
              backgroundImage: `linear-gradient(to right, ${normalizeHexColor(theme.bannerFrom, '#58070E')}, ${normalizeHexColor(theme.bannerVia, '#9E0B18')}, ${normalizeHexColor(theme.bannerFrom, '#58070E')})`,
            }}
            className="rounded-xl px-4 py-2 flex items-center justify-between text-xs mb-4"
          >
            <span className="font-semibold truncate">{draft.announcementText}</span>
            <span
              style={{ backgroundColor: normalizeHexColor(theme.primaryAccent, '#1CAB55') }}
              className="px-2.5 py-1 rounded text-[11px] font-bold shrink-0"
            >
              {draft.announcementCta || 'Explore'}
            </span>
          </div>
          <div
            style={{
              background: `radial-gradient(circle at 50% 0%, ${normalizeHexColor(theme.heroGlowColor, '#EF4444')}55, transparent 68%)`,
            }}
            className="rounded-xl border border-white/10 p-5 text-center"
          >
            <p className="text-lg font-extrabold">{draft.heroHeadlineBn || draft.heroHeadline}</p>
            <p className="text-xs text-slate-300 mt-1">{draft.heroSubheadlineBn || draft.heroSubheadline}</p>
            <div className="mt-4 flex justify-center gap-3">
              <span
                style={{ backgroundColor: normalizeHexColor(theme.primaryAccent, '#1CAB55') }}
                className="px-4 py-1.5 rounded-full text-xs font-bold"
              >
                Primary CTA Preview
              </span>
              <span
                style={{ color: normalizeHexColor(theme.onlineAccent, '#38BDF8') }}
                className="px-4 py-1.5 rounded-full text-xs font-bold border border-white/15"
              >
                Online Accent
              </span>
            </div>
          </div>
        </div>

        {/* 1-Click Presets */}
        <div className={`border rounded-2xl p-5 ${cardBg}`}>
          <h3 className="text-sm font-bold mb-3 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>One-Click Color Palettes</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {COLOR_PRESETS.map((preset) => {
              const isCurrent =
                normalizeHexColor(theme.primaryAccent, '') ===
                  normalizeHexColor(preset.theme.primaryAccent, '') &&
                normalizeHexColor(theme.heroGlowColor, '') ===
                  normalizeHexColor(preset.theme.heroGlowColor, '');
              return (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      themeColors: { ...preset.theme },
                    }))
                  }
                  className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${subCardBg} ${
                    isCurrent ? 'ring-2 ring-amber-400' : 'hover:border-amber-400/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="w-4 h-4 rounded-full border border-white/20"
                        style={{ backgroundColor: preset.theme.primaryAccent }}
                      />
                      <span
                        className="w-4 h-4 rounded-full border border-white/20"
                        style={{ backgroundColor: preset.theme.heroGlowColor }}
                      />
                      <span
                        className="w-4 h-4 rounded-full border border-white/20"
                        style={{ backgroundColor: preset.theme.onlineAccent }}
                      />
                    </div>
                    {isCurrent && <Check className="w-4 h-4 text-amber-400" />}
                  </div>
                  <p className="mt-2.5 text-xs font-bold">{preset.name}</p>
                  <p className={`text-[11px] mt-0.5 leading-snug ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                    {preset.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Granular Color Controls & Motion Switch */}
        <div className={`border rounded-2xl p-5 space-y-5 ${cardBg}`}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className={`p-4 rounded-xl border flex flex-wrap items-center justify-between gap-4 ${subCardBg}`}>
              <div>
                <p className="text-xs font-bold">Storefront Animations &amp; Counting Effects</p>
                <p className={`text-[11px] mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  Controls live starfield meteors, bobbing CTA, light sweep, and animated counters.
                </p>
              </div>
              <label className="inline-flex items-center gap-2.5 text-xs font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={theme.animationsEnabled !== false}
                  onChange={(e) => setColorField('animationsEnabled', e.target.checked)}
                  className="w-4 h-4 accent-amber-500"
                />
                <span>{theme.animationsEnabled !== false ? 'Enabled' : 'Static Mode'}</span>
              </label>
            </div>

            <div className={`p-4 rounded-xl border flex flex-wrap items-center justify-between gap-4 ${subCardBg}`}>
              <div>
                <p className="text-xs font-bold">Mouse-Hover Spotlight Light Effect</p>
                <p className={`text-[11px] mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  Interactive cursor glow across every home page section and card.
                </p>
              </div>
              <label className="inline-flex items-center gap-2.5 text-xs font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={theme.spotlightEnabled !== false}
                  onChange={(e) => setColorField('spotlightEnabled', e.target.checked)}
                  className="w-4 h-4 accent-amber-500"
                />
                <span>{theme.spotlightEnabled !== false ? 'Enabled' : 'Disabled'}</span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {colorFields.map((item) => {
              const currentHex = normalizeHexColor(String(theme[item.key] || ''), '#1CAB55');
              return (
                <div key={item.key} className={`p-3.5 rounded-xl border ${subCardBg}`}>
                  <p className="text-xs font-bold">{item.label}</p>
                  <p className={`text-[10px] mt-0.5 mb-2.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    {item.desc}
                  </p>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      aria-label={item.label}
                      value={currentHex}
                      onChange={(e) => setColorField(item.key, e.target.value.toUpperCase())}
                      className="w-9 h-9 rounded-lg border border-white/15 bg-transparent cursor-pointer shrink-0"
                    />
                    <input
                      type="text"
                      value={String(theme[item.key] || '')}
                      onChange={(e) => setColorField(item.key, e.target.value)}
                      className={`${inputCls} font-mono uppercase`}
                      placeholder="#1CAB55"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // WEBSITE MANAGEMENT MODE
  const sectionTabs: Array<{ id: WebsiteSectionTab; label: string }> = [
    { id: 'hero', label: 'Hero & Promo Strip' },
    { id: 'tracks', label: 'Hero Track Cards' },
    { id: 'campuses', label: 'Campuses & Programs' },
    { id: 'features', label: 'Online & Offline Cards' },
    { id: 'resources', label: 'Study Hub & Mock Tabs' },
    { id: 'banner', label: 'Final Admission Banner' },
    { id: 'stats', label: 'Animated Counters' },
    { id: 'testimonials', label: 'Testimonials' },
    { id: 'footer', label: 'Section Titles & Footer' },
  ];

  const copy = draft.sectionCopy || SEED_SITE_SETTINGS.sectionCopy!;
  const stats = draft.statsCounters || SEED_SITE_SETTINGS.statsCounters!;
  const heroTracks = draft.heroTracks || [];
  const campuses = draft.campuses || [];
  const offlinePrograms = draft.offlinePrograms || [];
  const onlineFeatures = draft.onlineFeatures || [];
  const offlineHighlights = draft.offlineHighlights || [];
  const studyResources = draft.studyResources || [];
  const admissionBanner: AdmissionBannerConfig =
    draft.admissionBanner || SEED_SITE_SETTINGS.admissionBanner!;
  const testimonials = draft.testimonials || [];

  const updateCopy = (k: keyof NonNullable<SiteSettings['sectionCopy']>, val: string) => {
    setDraft((prev) => ({
      ...prev,
      sectionCopy: {
        ...SEED_SITE_SETTINGS.sectionCopy!,
        ...(prev.sectionCopy || {}),
        [k]: val,
      },
    }));
  };

  const updateStat = (k: keyof NonNullable<SiteSettings['statsCounters']>, val: number) => {
    setDraft((prev) => ({
      ...prev,
      statsCounters: {
        ...SEED_SITE_SETTINGS.statsCounters!,
        ...(prev.statsCounters || {}),
        [k]: val,
      },
    }));
  };

  return (
    <div className="space-y-6">
      <div className={`border rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 ${cardBg}`}>
        <div>
          <h2 className="text-base font-extrabold">
            Full Home Page Website Management (CMS)
          </h2>
          <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            Add, edit, reorder, or delete any headline, track card, campus, program, feature card, animated stat, testimonial, or footer info.
          </p>
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-amber-500 to-orange-600 hover:opacity-95 inline-flex items-center gap-2 shadow-lg shadow-orange-500/20 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving to Firestore...' : 'Save & Publish All Home Changes'}</span>
        </button>
      </div>

      {/* Sub-navigation Pills */}
      <div className="flex flex-wrap gap-2">
        {sectionTabs.map((st) => {
          const active = subTab === st.id;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => setSubTab(st.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-md shadow-orange-500/20'
                  : isDark
                    ? 'bg-[#0B1228] border border-white/10 text-slate-300 hover:bg-white/10'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {st.label}
            </button>
          );
        })}
      </div>

      {/* 1. HERO & PROMO */}
      {subTab === 'hero' && (
        <div className={`border rounded-2xl p-6 space-y-5 ${cardBg}`}>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold">Top Announcement Strip &amp; Hero Headlines (BN / EN)</h3>
            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={draft.announcementActive}
                onChange={(e) => setDraft({ ...draft, announcementActive: e.target.checked })}
                className="w-4 h-4 accent-amber-500"
              />
              <span>Show Top Promo Banner</span>
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Promo Banner Text (Bangla)</label>
              <input
                value={draft.announcementTextBn || ''}
                onChange={(e) => setDraft({ ...draft, announcementTextBn: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Promo Banner Text (English)</label>
              <input
                value={draft.announcementText}
                onChange={(e) => setDraft({ ...draft, announcementText: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Promo Button CTA (Bangla)</label>
              <input
                value={draft.announcementCtaBn || ''}
                onChange={(e) => setDraft({ ...draft, announcementCtaBn: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Promo Button CTA (English)</label>
              <input
                value={draft.announcementCta || ''}
                onChange={(e) => setDraft({ ...draft, announcementCta: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Hero Headline (Bangla)</label>
              <input
                value={draft.heroHeadlineBn || ''}
                onChange={(e) => setDraft({ ...draft, heroHeadlineBn: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Hero Headline (English)</label>
              <input
                value={draft.heroHeadline}
                onChange={(e) => setDraft({ ...draft, heroHeadline: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Hero Subheadline (Bangla)</label>
              <textarea
                rows={2}
                value={draft.heroSubheadlineBn || ''}
                onChange={(e) => setDraft({ ...draft, heroSubheadlineBn: e.target.value })}
                className={textareaCls}
              />
            </div>
            <div>
              <label className={labelCls}>Hero Subheadline (English)</label>
              <textarea
                rows={2}
                value={draft.heroSubheadline}
                onChange={(e) => setDraft({ ...draft, heroSubheadline: e.target.value })}
                className={textareaCls}
              />
            </div>
            <div>
              <label className={labelCls}>Hero Explore CTA Button (Bangla)</label>
              <input
                value={draft.heroExploreCtaBn || ''}
                onChange={(e) => setDraft({ ...draft, heroExploreCtaBn: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Hero Explore CTA Button (English)</label>
              <input
                value={draft.heroExploreCtaEn || ''}
                onChange={(e) => setDraft({ ...draft, heroExploreCtaEn: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Bobbing Enroll CTA Label (Bangla — এখন ভর্তি হোন)</label>
              <input
                value={draft.floatingEnrollBn || ''}
                onChange={(e) => setDraft({ ...draft, floatingEnrollBn: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Bobbing Enroll CTA Label (English)</label>
              <input
                value={draft.floatingEnrollEn || ''}
                onChange={(e) => setDraft({ ...draft, floatingEnrollEn: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={draft.floatingEnrollActive !== false}
              onChange={(e) => setDraft({ ...draft, floatingEnrollActive: e.target.checked })}
              className="w-4 h-4 accent-amber-500"
            />
            <span>Show Animated Bobbing &amp; Light-Sweep &ldquo;এখন ভর্তি হোন&rdquo; Button</span>
          </label>
        </div>
      )}

      {/* 2. HERO TRACK CARDS */}
      {subTab === 'tracks' && (
        <div className={`border rounded-2xl p-6 space-y-4 ${cardBg}`}>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold">Hero Cosmic Track Cards ({heroTracks.length}/12)</h3>
              <p className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                Edit gradients, badges, status pills, or add/remove track cards inside the Hero.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (heroTracks.length >= 12) return;
                const item: HeroTrackItem = {
                  id: `ht-${Date.now()}`,
                  category: 'IELTS',
                  titleBn: 'নতুন ব্যাচ',
                  titleEn: 'New Track',
                  badge: 'NEW',
                  statusTagBn: 'ভর্তি চলছে',
                  statusTagEn: 'Open',
                  highlighted: false,
                  colorFrom: '#38BDF8',
                  colorTo: '#2563EB',
                };
                setDraft({ ...draft, heroTracks: [...heroTracks, item] });
              }}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Track Card</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {heroTracks.map((tr, idx) => (
              <div key={tr.id} className={`p-4 rounded-xl border space-y-3 ${subCardBg}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-amber-400">#{idx + 1} · {tr.titleEn}</span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setDraft({ ...draft, heroTracks: swapArrayItems(heroTracks, idx, -1) })}
                      className="p-1.5 rounded hover:bg-white/10 cursor-pointer"
                      aria-label="Move up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDraft({ ...draft, heroTracks: swapArrayItems(heroTracks, idx, 1) })}
                      className="p-1.5 rounded hover:bg-white/10 cursor-pointer"
                      aria-label="Move down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({ ...draft, heroTracks: heroTracks.filter((x) => x.id !== tr.id) })
                      }
                      className="p-1.5 rounded text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                      aria-label={`Delete ${tr.titleEn}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className={labelCls}>Title (BN)</label>
                    <input
                      value={tr.titleBn}
                      onChange={(e) => {
                        const next = [...heroTracks];
                        next[idx] = { ...tr, titleBn: e.target.value };
                        setDraft({ ...draft, heroTracks: next });
                      }}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Title (EN)</label>
                    <input
                      value={tr.titleEn}
                      onChange={(e) => {
                        const next = [...heroTracks];
                        next[idx] = { ...tr, titleEn: e.target.value };
                        setDraft({ ...draft, heroTracks: next });
                      }}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Icon Badge</label>
                    <input
                      value={tr.badge}
                      onChange={(e) => {
                        const next = [...heroTracks];
                        next[idx] = { ...tr, badge: e.target.value };
                        setDraft({ ...draft, heroTracks: next });
                      }}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Links to Category</label>
                    <select
                      value={tr.category}
                      onChange={(e) => {
                        const next = [...heroTracks];
                        next[idx] = { ...tr, category: e.target.value as CourseCategory };
                        setDraft({ ...draft, heroTracks: next });
                      }}
                      className={inputCls}
                    >
                      {COURSE_CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Bottom Pill (BN)</label>
                    <input
                      value={tr.statusTagBn}
                      onChange={(e) => {
                        const next = [...heroTracks];
                        next[idx] = { ...tr, statusTagBn: e.target.value };
                        setDraft({ ...draft, heroTracks: next });
                      }}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Bottom Pill (EN)</label>
                    <input
                      value={tr.statusTagEn}
                      onChange={(e) => {
                        const next = [...heroTracks];
                        next[idx] = { ...tr, statusTagEn: e.target.value };
                        setDraft({ ...draft, heroTracks: next });
                      }}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Tile Start Color</label>
                    <input
                      type="color"
                      value={normalizeHexColor(tr.colorFrom, '#38BDF8')}
                      onChange={(e) => {
                        const next = [...heroTracks];
                        next[idx] = { ...tr, colorFrom: e.target.value };
                        setDraft({ ...draft, heroTracks: next });
                      }}
                      className="w-full h-9 rounded-lg border border-white/15 bg-transparent cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Tile End Color</label>
                    <input
                      type="color"
                      value={normalizeHexColor(tr.colorTo, '#2563EB')}
                      onChange={(e) => {
                        const next = [...heroTracks];
                        next[idx] = { ...tr, colorTo: e.target.value };
                        setDraft({ ...draft, heroTracks: next });
                      }}
                      className="w-full h-9 rounded-lg border border-white/15 bg-transparent cursor-pointer"
                    />
                  </div>
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={tr.highlighted}
                    onChange={(e) => {
                      const next = [...heroTracks];
                      next[idx] = { ...tr, highlighted: e.target.checked };
                      setDraft({ ...draft, heroTracks: next });
                    }}
                    className="accent-amber-500"
                  />
                  <span>Glowing Amber-Crimson Border Frame</span>
                </label>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. CAMPUSES & OFFLINE PROGRAMS */}
      {subTab === 'campuses' && (
        <div className="space-y-6">
          <div className={`border rounded-2xl p-6 space-y-4 ${cardBg}`}>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold">Campus Branches ({campuses.length}/16)</h3>
              <button
                type="button"
                onClick={() => {
                  if (campuses.length >= 16) return;
                  const nextItem: CampusItem = {
                    id: `camp-${Date.now()}`,
                    nameBn: 'নতুন ব্রাঞ্চ',
                    nameEn: 'New Campus Branch',
                    addressBn: 'ঢাকা, বাংলাদেশ',
                    addressEn: 'Dhaka, Bangladesh',
                  };
                  setDraft({ ...draft, campuses: [...campuses, nextItem] });
                }}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Campus</span>
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {campuses.map((camp, idx) => (
                <div key={camp.id} className={`p-4 rounded-xl border space-y-2.5 ${subCardBg}`}>
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-emerald-400">{camp.nameEn}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({ ...draft, campuses: campuses.filter((c) => c.id !== camp.id) })
                      }
                      className="text-rose-400 hover:bg-rose-500/15 p-1 rounded cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      placeholder="Name (BN)"
                      value={camp.nameBn}
                      onChange={(e) => {
                        const next = [...campuses];
                        next[idx] = { ...camp, nameBn: e.target.value };
                        setDraft({ ...draft, campuses: next });
                      }}
                      className={inputCls}
                    />
                    <input
                      placeholder="Name (EN)"
                      value={camp.nameEn}
                      onChange={(e) => {
                        const next = [...campuses];
                        next[idx] = { ...camp, nameEn: e.target.value };
                        setDraft({ ...draft, campuses: next });
                      }}
                      className={inputCls}
                    />
                  </div>
                  <input
                    placeholder="Address (BN)"
                    value={camp.addressBn}
                    onChange={(e) => {
                      const next = [...campuses];
                      next[idx] = { ...camp, addressBn: e.target.value };
                      setDraft({ ...draft, campuses: next });
                    }}
                    className={inputCls}
                  />
                  <input
                    placeholder="Address (EN)"
                    value={camp.addressEn}
                    onChange={(e) => {
                      const next = [...campuses];
                      next[idx] = { ...camp, addressEn: e.target.value };
                      setDraft({ ...draft, campuses: next });
                    }}
                    className={inputCls}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className={`border rounded-2xl p-6 space-y-4 ${cardBg}`}>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold">Offline &amp; Hybrid Program Cards ({offlinePrograms.length}/16)</h3>
              <button
                type="button"
                onClick={() => {
                  if (offlinePrograms.length >= 16) return;
                  const nextProg: OfflineProgramItem = {
                    id: `prog-${Date.now()}`,
                    titleBn: 'নতুন প্রোগ্রাম',
                    titleEn: 'New Program',
                    audienceBn: 'সকল শিক্ষার্থী',
                    audienceEn: 'All Learners',
                    category: 'Spoken English',
                    imageUrl: IMAGE_OPTIONS[0].url,
                    highlighted: false,
                  };
                  setDraft({ ...draft, offlinePrograms: [...offlinePrograms, nextProg] });
                }}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Program Card</span>
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {offlinePrograms.map((prog, idx) => (
                <div key={prog.id} className={`p-4 rounded-xl border space-y-2.5 ${subCardBg}`}>
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-amber-400">{prog.titleEn}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          offlinePrograms: offlinePrograms.filter((p) => p.id !== prog.id),
                        })
                      }
                      className="text-rose-400 hover:bg-rose-500/15 p-1 rounded cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      placeholder="Title (BN)"
                      value={prog.titleBn}
                      onChange={(e) => {
                        const next = [...offlinePrograms];
                        next[idx] = { ...prog, titleBn: e.target.value };
                        setDraft({ ...draft, offlinePrograms: next });
                      }}
                      className={inputCls}
                    />
                    <input
                      placeholder="Title (EN)"
                      value={prog.titleEn}
                      onChange={(e) => {
                        const next = [...offlinePrograms];
                        next[idx] = { ...prog, titleEn: e.target.value };
                        setDraft({ ...draft, offlinePrograms: next });
                      }}
                      className={inputCls}
                    />
                    <input
                      placeholder="Audience (BN)"
                      value={prog.audienceBn}
                      onChange={(e) => {
                        const next = [...offlinePrograms];
                        next[idx] = { ...prog, audienceBn: e.target.value };
                        setDraft({ ...draft, offlinePrograms: next });
                      }}
                      className={inputCls}
                    />
                    <input
                      placeholder="Audience (EN)"
                      value={prog.audienceEn}
                      onChange={(e) => {
                        const next = [...offlinePrograms];
                        next[idx] = { ...prog, audienceEn: e.target.value };
                        setDraft({ ...draft, offlinePrograms: next });
                      }}
                      className={inputCls}
                    />
                    <select
                      value={prog.category}
                      onChange={(e) => {
                        const next = [...offlinePrograms];
                        next[idx] = { ...prog, category: e.target.value as CourseCategory };
                        setDraft({ ...draft, offlinePrograms: next });
                      }}
                      className={inputCls}
                    >
                      {COURSE_CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                    <select
                      value={prog.imageUrl}
                      onChange={(e) => {
                        const next = [...offlinePrograms];
                        next[idx] = { ...prog, imageUrl: e.target.value };
                        setDraft({ ...draft, offlinePrograms: next });
                      }}
                      className={inputCls}
                    >
                      {IMAGE_OPTIONS.map((opt) => (
                        <option key={opt.url} value={opt.url}>{opt.label}</option>
                      ))}
                    </select>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={prog.highlighted}
                      onChange={(e) => {
                        const next = [...offlinePrograms];
                        next[idx] = { ...prog, highlighted: e.target.checked };
                        setDraft({ ...draft, offlinePrograms: next });
                      }}
                      className="accent-amber-500"
                    />
                    <span>Highlight Featured Glow Frame</span>
                  </label>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. ONLINE & OFFLINE FEATURE CARDS */}
      {subTab === 'features' && (
        <div className="space-y-6">
          <div className={`border rounded-2xl p-6 space-y-4 ${cardBg}`}>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold">Online Platform Feature Cards ({onlineFeatures.length}/12)</h3>
              <button
                type="button"
                onClick={() => {
                  if (onlineFeatures.length >= 12) return;
                  const item: OnlineFeatureItem = {
                    id: `of-${Date.now()}`,
                    tag: 'LMS Feature',
                    titleBn: 'নতুন ফিচার',
                    titleEn: 'New Online Feature',
                    descBn: 'বিস্তারিত বিবরণ লিখুন',
                    descEn: 'Describe this feature for students',
                    ctaBn: 'দেখুন',
                    ctaEn: 'Explore',
                    metricBadge: '100%',
                  };
                  setDraft({ ...draft, onlineFeatures: [...onlineFeatures, item] });
                }}
                className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Feature</span>
              </button>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {onlineFeatures.map((feat, idx) => (
                <div key={feat.id} className={`p-4 rounded-xl border space-y-2.5 ${subCardBg}`}>
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-sky-400">{feat.tag}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          onlineFeatures: onlineFeatures.filter((x) => x.id !== feat.id),
                        })
                      }
                      className="text-rose-400 p-1 rounded hover:bg-rose-500/15 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <input
                    placeholder="Stage Tag"
                    value={feat.tag}
                    onChange={(e) => {
                      const next = [...onlineFeatures];
                      next[idx] = { ...feat, tag: e.target.value };
                      setDraft({ ...draft, onlineFeatures: next });
                    }}
                    className={inputCls}
                  />
                  <input
                    placeholder="Title (BN)"
                    value={feat.titleBn}
                    onChange={(e) => {
                      const next = [...onlineFeatures];
                      next[idx] = { ...feat, titleBn: e.target.value };
                      setDraft({ ...draft, onlineFeatures: next });
                    }}
                    className={inputCls}
                  />
                  <input
                    placeholder="Title (EN)"
                    value={feat.titleEn}
                    onChange={(e) => {
                      const next = [...onlineFeatures];
                      next[idx] = { ...feat, titleEn: e.target.value };
                      setDraft({ ...draft, onlineFeatures: next });
                    }}
                    className={inputCls}
                  />
                  <textarea
                    rows={2}
                    placeholder="Desc (BN)"
                    value={feat.descBn}
                    onChange={(e) => {
                      const next = [...onlineFeatures];
                      next[idx] = { ...feat, descBn: e.target.value };
                      setDraft({ ...draft, onlineFeatures: next });
                    }}
                    className={textareaCls}
                  />
                  <textarea
                    rows={2}
                    placeholder="Desc (EN)"
                    value={feat.descEn}
                    onChange={(e) => {
                      const next = [...onlineFeatures];
                      next[idx] = { ...feat, descEn: e.target.value };
                      setDraft({ ...draft, onlineFeatures: next });
                    }}
                    className={textareaCls}
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      placeholder="CTA (BN)"
                      value={feat.ctaBn}
                      onChange={(e) => {
                        const next = [...onlineFeatures];
                        next[idx] = { ...feat, ctaBn: e.target.value };
                        setDraft({ ...draft, onlineFeatures: next });
                      }}
                      className={inputCls}
                    />
                    <input
                      placeholder="CTA (EN)"
                      value={feat.ctaEn}
                      onChange={(e) => {
                        const next = [...onlineFeatures];
                        next[idx] = { ...feat, ctaEn: e.target.value };
                        setDraft({ ...draft, onlineFeatures: next });
                      }}
                      className={inputCls}
                    />
                  </div>
                  <input
                    placeholder="Metric Badge (e.g. 92%)"
                    value={feat.metricBadge}
                    onChange={(e) => {
                      const next = [...onlineFeatures];
                      next[idx] = { ...feat, metricBadge: e.target.value };
                      setDraft({ ...draft, onlineFeatures: next });
                    }}
                    className={inputCls}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className={`border rounded-2xl p-6 space-y-4 ${cardBg}`}>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold">Offline Classroom Highlights ({offlineHighlights.length}/12)</h3>
              <button
                type="button"
                onClick={() => {
                  if (offlineHighlights.length >= 12) return;
                  const item: OfflineHighlightItem = {
                    id: `oh-${Date.now()}`,
                    titleBn: 'নতুন ক্লাসরুম সুবিধা',
                    titleEn: 'New Classroom Highlight',
                    descBn: 'বিস্তারিত লিখুন',
                    descEn: 'Describe highlight',
                    imageUrl: IMAGE_OPTIONS[0].url,
                  };
                  setDraft({ ...draft, offlineHighlights: [...offlineHighlights, item] });
                }}
                className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Highlight</span>
              </button>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {offlineHighlights.map((hl, idx) => (
                <div key={hl.id} className={`p-4 rounded-xl border space-y-2.5 ${subCardBg}`}>
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-rose-400">{hl.titleEn}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          offlineHighlights: offlineHighlights.filter((x) => x.id !== hl.id),
                        })
                      }
                      className="text-rose-400 p-1 rounded hover:bg-rose-500/15 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <input
                    placeholder="Title (BN)"
                    value={hl.titleBn}
                    onChange={(e) => {
                      const next = [...offlineHighlights];
                      next[idx] = { ...hl, titleBn: e.target.value };
                      setDraft({ ...draft, offlineHighlights: next });
                    }}
                    className={inputCls}
                  />
                  <input
                    placeholder="Title (EN)"
                    value={hl.titleEn}
                    onChange={(e) => {
                      const next = [...offlineHighlights];
                      next[idx] = { ...hl, titleEn: e.target.value };
                      setDraft({ ...draft, offlineHighlights: next });
                    }}
                    className={inputCls}
                  />
                  <textarea
                    rows={2}
                    placeholder="Desc (BN)"
                    value={hl.descBn}
                    onChange={(e) => {
                      const next = [...offlineHighlights];
                      next[idx] = { ...hl, descBn: e.target.value };
                      setDraft({ ...draft, offlineHighlights: next });
                    }}
                    className={textareaCls}
                  />
                  <textarea
                    rows={2}
                    placeholder="Desc (EN)"
                    value={hl.descEn}
                    onChange={(e) => {
                      const next = [...offlineHighlights];
                      next[idx] = { ...hl, descEn: e.target.value };
                      setDraft({ ...draft, offlineHighlights: next });
                    }}
                    className={textareaCls}
                  />
                  <select
                    value={hl.imageUrl}
                    onChange={(e) => {
                      const next = [...offlineHighlights];
                      next[idx] = { ...hl, imageUrl: e.target.value };
                      setDraft({ ...draft, offlineHighlights: next });
                    }}
                    className={inputCls}
                  >
                    {IMAGE_OPTIONS.map((opt) => (
                      <option key={opt.url} value={opt.url}>{opt.label}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4B. STUDY HUB & MOCK TEST TABS */}
      {subTab === 'resources' && (
        <div className={`border rounded-2xl p-6 space-y-4 ${cardBg}`}>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold">Study Hub Tab Cards ({studyResources.length}/16)</h3>
              <p className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                Manage interactive 10MS-style tabbed Study Hub cards with photos, Bangla/English copy, and badges.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (studyResources.length >= 16) return;
                const nextRes: StudyResourceItem = {
                  id: `sr-${Date.now()}`,
                  tab: 'IELTS Mock Tests',
                  titleBn: 'নতুন প্র্যাকটিস মক টেস্ট',
                  titleEn: 'New Interactive Mock Test',
                  descBn: 'বিস্তারিত বিবরণ লিখুন',
                  descEn: 'Describe this study resource',
                  ctaBn: 'প্র্যাকটিস করুন',
                  ctaEn: 'Practice Now',
                  metaBadge: 'Free PDF',
                  imageUrl: IMAGE_OPTIONS[6].url,
                  category: 'IELTS',
                };
                setDraft({ ...draft, studyResources: [...studyResources, nextRes] });
              }}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Study Resource</span>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {studyResources.map((sr, idx) => (
              <div key={sr.id} className={`p-4 rounded-xl border space-y-2.5 ${subCardBg}`}>
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-emerald-400">{sr.tab} · {sr.titleEn}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        studyResources: studyResources.filter((x) => x.id !== sr.id),
                      })
                    }
                    className="text-rose-400 p-1 rounded hover:bg-rose-500/15 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={sr.tab}
                    onChange={(e) => {
                      const next = [...studyResources];
                      next[idx] = { ...sr, tab: e.target.value as StudyResourceTab };
                      setDraft({ ...draft, studyResources: next });
                    }}
                    className={inputCls}
                  >
                    {STUDY_RESOURCE_TABS.map((tb) => (
                      <option key={tb} value={tb}>{tb}</option>
                    ))}
                  </select>
                  <select
                    value={sr.category}
                    onChange={(e) => {
                      const next = [...studyResources];
                      next[idx] = { ...sr, category: e.target.value as CourseCategory };
                      setDraft({ ...draft, studyResources: next });
                    }}
                    className={inputCls}
                  >
                    {COURSE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <input
                    placeholder="Title (BN)"
                    value={sr.titleBn}
                    onChange={(e) => {
                      const next = [...studyResources];
                      next[idx] = { ...sr, titleBn: e.target.value };
                      setDraft({ ...draft, studyResources: next });
                    }}
                    className={inputCls}
                  />
                  <input
                    placeholder="Title (EN)"
                    value={sr.titleEn}
                    onChange={(e) => {
                      const next = [...studyResources];
                      next[idx] = { ...sr, titleEn: e.target.value };
                      setDraft({ ...draft, studyResources: next });
                    }}
                    className={inputCls}
                  />
                  <input
                    placeholder="CTA (BN)"
                    value={sr.ctaBn}
                    onChange={(e) => {
                      const next = [...studyResources];
                      next[idx] = { ...sr, ctaBn: e.target.value };
                      setDraft({ ...draft, studyResources: next });
                    }}
                    className={inputCls}
                  />
                  <input
                    placeholder="CTA (EN)"
                    value={sr.ctaEn}
                    onChange={(e) => {
                      const next = [...studyResources];
                      next[idx] = { ...sr, ctaEn: e.target.value };
                      setDraft({ ...draft, studyResources: next });
                    }}
                    className={inputCls}
                  />
                  <input
                    placeholder="Badge (e.g. Free Mock)"
                    value={sr.metaBadge}
                    onChange={(e) => {
                      const next = [...studyResources];
                      next[idx] = { ...sr, metaBadge: e.target.value };
                      setDraft({ ...draft, studyResources: next });
                    }}
                    className={inputCls}
                  />
                  <select
                    value={sr.imageUrl}
                    onChange={(e) => {
                      const next = [...studyResources];
                      next[idx] = { ...sr, imageUrl: e.target.value };
                      setDraft({ ...draft, studyResources: next });
                    }}
                    className={inputCls}
                  >
                    {IMAGE_OPTIONS.map((opt) => (
                      <option key={opt.url} value={opt.url}>{opt.label}</option>
                    ))}
                  </select>
                </div>
                <textarea
                  rows={2}
                  placeholder="Description (BN)"
                  value={sr.descBn}
                  onChange={(e) => {
                    const next = [...studyResources];
                    next[idx] = { ...sr, descBn: e.target.value };
                    setDraft({ ...draft, studyResources: next });
                  }}
                  className={textareaCls}
                />
                <textarea
                  rows={2}
                  placeholder="Description (EN)"
                  value={sr.descEn}
                  onChange={(e) => {
                    const next = [...studyResources];
                    next[idx] = { ...sr, descEn: e.target.value };
                    setDraft({ ...draft, studyResources: next });
                  }}
                  className={textareaCls}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4C. FINAL ADMISSION BANNER */}
      {subTab === 'banner' && (
        <div className={`border rounded-2xl p-6 space-y-4 ${cardBg}`}>
          <h3 className="text-sm font-bold">Bottom Admission Callout Banner</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Badge (Bangla)</label>
              <input
                value={admissionBanner.badgeBn}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    admissionBanner: { ...admissionBanner, badgeBn: e.target.value },
                  })
                }
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Badge (English)</label>
              <input
                value={admissionBanner.badgeEn}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    admissionBanner: { ...admissionBanner, badgeEn: e.target.value },
                  })
                }
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Headline (Bangla)</label>
              <input
                value={admissionBanner.headlineBn}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    admissionBanner: { ...admissionBanner, headlineBn: e.target.value },
                  })
                }
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Headline (English)</label>
              <input
                value={admissionBanner.headlineEn}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    admissionBanner: { ...admissionBanner, headlineEn: e.target.value },
                  })
                }
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Subheadline (Bangla)</label>
              <textarea
                rows={2}
                value={admissionBanner.subBn}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    admissionBanner: { ...admissionBanner, subBn: e.target.value },
                  })
                }
                className={textareaCls}
              />
            </div>
            <div>
              <label className={labelCls}>Subheadline (English)</label>
              <textarea
                rows={2}
                value={admissionBanner.subEn}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    admissionBanner: { ...admissionBanner, subEn: e.target.value },
                  })
                }
                className={textareaCls}
              />
            </div>
            <div>
              <label className={labelCls}>Banner Button CTA (Bangla)</label>
              <input
                value={admissionBanner.ctaBn}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    admissionBanner: { ...admissionBanner, ctaBn: e.target.value },
                  })
                }
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Banner Button CTA (English)</label>
              <input
                value={admissionBanner.ctaEn}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    admissionBanner: { ...admissionBanner, ctaEn: e.target.value },
                  })
                }
                className={inputCls}
              />
            </div>
            <div className="md:col-span-2">
              <label className={labelCls}>Classroom Showcase Image</label>
              <select
                value={admissionBanner.imageUrl}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    admissionBanner: { ...admissionBanner, imageUrl: e.target.value },
                  })
                }
                className={inputCls}
              >
                {IMAGE_OPTIONS.map((opt) => (
                  <option key={opt.url} value={opt.url}>{opt.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* 5. ANIMATED COUNTERS */}
      {subTab === 'stats' && (
        <div className={`border rounded-2xl p-6 space-y-5 ${cardBg}`}>
          <div>
            <h3 className="text-sm font-bold">Animated Home Page Counting Metrics</h3>
            <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              These numbers smoothly animate from 0 to target on scroll in both Bangla and English views.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className={`p-4 rounded-xl border ${subCardBg}`}>
              <label className={labelCls}>Active Learners (+)</label>
              <input
                type="number"
                min={0}
                value={stats.activeLearners}
                onChange={(e) => updateStat('activeLearners', Number(e.target.value))}
                className={`${inputCls} font-mono`}
              />
            </div>
            <div className={`p-4 rounded-xl border ${subCardBg}`}>
              <label className={labelCls}>Average Rating (0 - 5.0)</label>
              <input
                type="number"
                step="0.1"
                min={0}
                max={5}
                value={stats.ratingScore}
                onChange={(e) => updateStat('ratingScore', Number(e.target.value))}
                className={`${inputCls} font-mono`}
              />
            </div>
            <div className={`p-4 rounded-xl border ${subCardBg}`}>
              <label className={labelCls}>Success Rate (%)</label>
              <input
                type="number"
                min={0}
                max={100}
                value={stats.successRatePercent}
                onChange={(e) => updateStat('successRatePercent', Number(e.target.value))}
                className={`${inputCls} font-mono`}
              />
            </div>
            <div className={`p-4 rounded-xl border ${subCardBg}`}>
              <label className={labelCls}>Campuses &amp; Studio Count</label>
              <input
                type="number"
                min={1}
                value={stats.campusBranches}
                onChange={(e) => updateStat('campusBranches', Number(e.target.value))}
                className={`${inputCls} font-mono`}
              />
            </div>
          </div>
        </div>
      )}

      {/* 6. TESTIMONIALS */}
      {subTab === 'testimonials' && (
        <div className={`border rounded-2xl p-6 space-y-4 ${cardBg}`}>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold">Student &amp; Guardian Testimonials ({testimonials.length}/24)</h3>
            <button
              type="button"
              onClick={() => {
                if (testimonials.length >= 24) return;
                const item: TestimonialItem = {
                  id: `test-${Date.now()}`,
                  quoteBn: 'দারুণ কোর্স অভিজ্ঞতা!',
                  quoteEn: 'Great learning experience at Alom’s English Center!',
                  nameBn: 'নতুন শিক্ষার্থী',
                  nameEn: 'New Student',
                  roleBn: 'IELTS শিক্ষার্থী',
                  roleEn: 'IELTS Learner',
                };
                setDraft({ ...draft, testimonials: [...testimonials, item] });
              }}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Testimonial</span>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {testimonials.map((item, idx) => (
              <div key={item.id} className={`p-4 rounded-xl border space-y-2.5 ${subCardBg}`}>
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-emerald-400">{item.nameEn}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        testimonials: testimonials.filter((x) => x.id !== item.id),
                      })
                    }
                    className="text-rose-400 p-1 rounded hover:bg-rose-500/15 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    placeholder="Student Name (BN)"
                    value={item.nameBn}
                    onChange={(e) => {
                      const next = [...testimonials];
                      next[idx] = { ...item, nameBn: e.target.value };
                      setDraft({ ...draft, testimonials: next });
                    }}
                    className={inputCls}
                  />
                  <input
                    placeholder="Student Name (EN)"
                    value={item.nameEn}
                    onChange={(e) => {
                      const next = [...testimonials];
                      next[idx] = { ...item, nameEn: e.target.value };
                      setDraft({ ...draft, testimonials: next });
                    }}
                    className={inputCls}
                  />
                  <input
                    placeholder="Role / Score (BN)"
                    value={item.roleBn}
                    onChange={(e) => {
                      const next = [...testimonials];
                      next[idx] = { ...item, roleBn: e.target.value };
                      setDraft({ ...draft, testimonials: next });
                    }}
                    className={inputCls}
                  />
                  <input
                    placeholder="Role / Score (EN)"
                    value={item.roleEn}
                    onChange={(e) => {
                      const next = [...testimonials];
                      next[idx] = { ...item, roleEn: e.target.value };
                      setDraft({ ...draft, testimonials: next });
                    }}
                    className={inputCls}
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="Quote (BN)"
                  value={item.quoteBn}
                  onChange={(e) => {
                    const next = [...testimonials];
                    next[idx] = { ...item, quoteBn: e.target.value };
                    setDraft({ ...draft, testimonials: next });
                  }}
                  className={textareaCls}
                />
                <textarea
                  rows={2}
                  placeholder="Quote (EN)"
                  value={item.quoteEn}
                  onChange={(e) => {
                    const next = [...testimonials];
                    next[idx] = { ...item, quoteEn: e.target.value };
                    setDraft({ ...draft, testimonials: next });
                  }}
                  className={textareaCls}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. SECTION TITLES & FOOTER */}
      {subTab === 'footer' && (
        <div className={`border rounded-2xl p-6 space-y-5 ${cardBg}`}>
          <h3 className="text-sm font-bold">Section Headings &amp; Footer Branding</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Centers Heading (BN)</label>
              <input value={copy.centerHeadingBn} onChange={(e) => updateCopy('centerHeadingBn', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Centers Heading (EN)</label>
              <input value={copy.centerHeadingEn} onChange={(e) => updateCopy('centerHeadingEn', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Catalog Heading (BN)</label>
              <input value={copy.catalogHeadingBn} onChange={(e) => updateCopy('catalogHeadingBn', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Catalog Heading (EN)</label>
              <input value={copy.catalogHeadingEn} onChange={(e) => updateCopy('catalogHeadingEn', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Online Learning Heading (BN)</label>
              <input value={copy.onlineHeadingBn} onChange={(e) => updateCopy('onlineHeadingBn', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Online Learning Heading (EN)</label>
              <input value={copy.onlineHeadingEn} onChange={(e) => updateCopy('onlineHeadingEn', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Offline Classroom Heading (BN)</label>
              <input value={copy.offlineHeadingBn} onChange={(e) => updateCopy('offlineHeadingBn', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Offline Classroom Heading (EN)</label>
              <input value={copy.offlineHeadingEn} onChange={(e) => updateCopy('offlineHeadingEn', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Study Hub Heading (BN)</label>
              <input value={copy.resourcesHeadingBn} onChange={(e) => updateCopy('resourcesHeadingBn', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Study Hub Heading (EN)</label>
              <input value={copy.resourcesHeadingEn} onChange={(e) => updateCopy('resourcesHeadingEn', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Mentors Heading (BN)</label>
              <input value={copy.teachersHeadingBn} onChange={(e) => updateCopy('teachersHeadingBn', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Mentors Heading (EN)</label>
              <input value={copy.teachersHeadingEn} onChange={(e) => updateCopy('teachersHeadingEn', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Outcomes Heading (BN)</label>
              <input value={copy.proofHeadingBn} onChange={(e) => updateCopy('proofHeadingBn', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Outcomes Heading (EN)</label>
              <input value={copy.proofHeadingEn} onChange={(e) => updateCopy('proofHeadingEn', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Footer Tagline (BN)</label>
              <input value={copy.footerTaglineBn} onChange={(e) => updateCopy('footerTaglineBn', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Footer Tagline (EN)</label>
              <input value={copy.footerTaglineEn} onChange={(e) => updateCopy('footerTaglineEn', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Footer Copyright (BN)</label>
              <input value={copy.footerCopyrightBn} onChange={(e) => updateCopy('footerCopyrightBn', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Footer Copyright (EN)</label>
              <input value={copy.footerCopyrightEn} onChange={(e) => updateCopy('footerCopyrightEn', e.target.value)} className={inputCls} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
