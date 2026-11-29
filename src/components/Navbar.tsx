import { Globe, Menu, Phone, Search, X } from 'lucide-react';
import { useState } from 'react';
import type { User } from 'firebase/auth';
import type { AppView, SiteSettings } from '../types/lms';
import { UI_COPY, type AppLanguage } from '../i18n/translations';
import { normalizeHexColor } from '../utils/lmsLogic';

interface NavbarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  user: User | null;
  isAdmin: boolean;
  isBranchManager?: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  authBusy: boolean;
  lang: AppLanguage;
  onChangeLang: (lang: AppLanguage) => void;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  onSearchSubmit?: () => void;
  settings?: SiteSettings;
}

export function Navbar({
  activeView,
  onNavigate,
  user,
  isAdmin,
  isBranchManager = false,
  onSignIn,
  onSignOut,
  authBusy,
  lang,
  onChangeLang,
  searchQuery = '',
  onSearchChange,
  onSearchSubmit,
  settings,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const t = UI_COPY[lang];

  const brandName = settings?.brandName?.trim() || t.brand;
  const hotlineText = (settings?.hotline?.trim() || '16910').split(' ')[0];
  const theme = settings?.themeColors;
  const primaryAccent = normalizeHexColor(theme?.primaryAccent, '#1CAB55');
  const navbarBg = normalizeHexColor(theme?.navbarBg, '#FFFFFF');
  const navbarText = normalizeHexColor(theme?.navbarText, '#0F172A');

  const navItems: Array<{ id: AppView; label: string }> = [
    { id: 'home', label: t.nav.courses },
    { id: 'live-classes', label: t.nav.liveClasses },
    { id: 'my-learning', label: t.nav.myLearning },
    { id: 'guardian', label: t.nav.guardian },
    { id: 'branch-manager', label: t.nav.branchManager },
    { id: 'verify-cert', label: t.nav.verifyCert },
    { id: 'admin', label: t.nav.admin },
  ];

  const handleNavClick = (view: AppView) => {
    onNavigate(view);
    setMobileMenuOpen(false);
  };

  return (
    <header
      style={{ backgroundColor: navbarBg, color: navbarText }}
      className="sticky top-0 z-40 backdrop-blur border-b border-slate-200/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2.5 sm:gap-4">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('home');
          }}
          style={{ color: navbarText }}
          className="text-base sm:text-lg font-extrabold tracking-tight whitespace-nowrap shrink-0 font-display"
        >
          {brandName}
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-3.5 xl:gap-4"
        >
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                style={
                  isActive
                    ? { color: primaryAccent, borderColor: primaryAccent }
                    : { color: navbarText, borderColor: 'transparent' }
                }
                className="text-xs xl:text-[13px] font-semibold whitespace-nowrap shrink-0 py-1 border-b-2 transition-opacity hover:opacity-80 cursor-pointer"
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {onSearchChange && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onSearchSubmit?.();
              }}
              className="hidden 2xl:flex items-center relative w-44"
            >
              <label htmlFor="header-course-search" className="sr-only">
                {t.hero.searchPlaceholder}
              </label>
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 pointer-events-none" />
              <input
                id="header-course-search"
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={lang === 'bn' ? 'সার্চ...' : 'Search...'}
                className="w-full h-9 pl-8 pr-3 rounded-full bg-white border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
              />
            </form>
          )}

          {/* 10MS-style BN / EN Language Switcher */}
          <div
            role="group"
            aria-label="Language switcher"
            className="inline-flex items-center p-0.5 rounded-full bg-slate-100 border border-slate-200 shrink-0"
          >
            <Globe className="w-3.5 h-3.5 text-slate-500 ml-2 mr-1 hidden sm:block" />
            <button
              type="button"
              onClick={() => onChangeLang('bn')}
              aria-pressed={lang === 'bn'}
              style={lang === 'bn' ? { backgroundColor: primaryAccent, color: '#FFFFFF' } : undefined}
              className={`px-2.5 py-1 text-[11px] font-bold rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'bn' ? '' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              বাং
            </button>
            <button
              type="button"
              onClick={() => onChangeLang('en')}
              aria-pressed={lang === 'en'}
              style={lang === 'en' ? { backgroundColor: primaryAccent, color: '#FFFFFF' } : undefined}
              className={`px-2.5 py-1 text-[11px] font-bold rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'en' ? '' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              EN
            </button>
          </div>

          <span
            style={{ color: primaryAccent }}
            className="hidden xl:inline-flex items-center gap-1 text-xs font-bold font-mono whitespace-nowrap shrink-0"
          >
            <Phone className="w-3.5 h-3.5" />
            {hotlineText}
          </span>

          {user ? (
            <div className="flex items-center gap-2">
              <span className="hidden xl:inline text-xs opacity-75 max-w-[110px] truncate">
                {user.displayName || user.email}
                {isAdmin ? ` · ${t.nav.adminBadge}` : isBranchManager ? ' · BM' : ''}
              </span>
              <button
                type="button"
                onClick={onSignOut}
                className="px-3 py-1.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.nav.signOut}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              disabled={authBusy}
              style={{ backgroundColor: primaryAccent }}
              className="px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60 rounded-lg transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              {authBusy ? t.nav.signingIn : t.nav.signIn}
            </button>
          )}

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden p-2 opacity-80 hover:bg-slate-100/60 rounded-lg"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div
          style={{ backgroundColor: navbarBg, color: navbarText }}
          className="lg:hidden border-t border-slate-200 px-4 py-3 space-y-1"
        >
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                style={isActive ? { color: primaryAccent } : undefined}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
                  isActive ? 'bg-emerald-50/80' : 'hover:bg-slate-100/60'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
}
