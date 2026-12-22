import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUp,
  BadgeAlert,
  Ban,
  BookOpen,
  CheckCircle2,
  Copyright,
  Flag,
  Gavel,
  HeartHandshake,
  Radio,
  Scale,
  Search,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n';
import type { CommunityGuidelinesSectionTranslation } from '../i18n/types';

const SECTION_STYLE_META: Record<
  CommunityGuidelinesSectionTranslation['id'],
  {
    icon: React.ComponentType<{ className?: string }>;
    accentClass: string;
  }
> = {
  'allowed-vs-prohibited': {
    icon: BookOpen,
    accentClass: 'text-cyan-300 border-cyan-400/35 bg-cyan-500/15',
  },
  'harassment-violence': {
    icon: ShieldAlert,
    accentClass: 'text-rose-300 border-rose-400/35 bg-rose-500/15',
  },
  'sexual-content': {
    icon: Ban,
    accentClass: 'text-pink-300 border-pink-400/35 bg-pink-500/15',
  },
  'child-safety': {
    icon: HeartHandshake,
    accentClass: 'text-emerald-300 border-emerald-400/35 bg-emerald-500/15',
  },
  'hate-speech': {
    icon: Scale,
    accentClass: 'text-amber-300 border-amber-400/35 bg-amber-500/15',
  },
  'fraud-spam-illegal': {
    icon: BadgeAlert,
    accentClass: 'text-orange-300 border-orange-400/35 bg-orange-500/15',
  },
  'copyright-impersonation': {
    icon: Copyright,
    accentClass: 'text-sky-300 border-sky-400/35 bg-sky-500/15',
  },
  'live-and-interaction': {
    icon: Radio,
    accentClass: 'text-purple-300 border-purple-400/35 bg-purple-500/15',
  },
  'how-to-report': {
    icon: Flag,
    accentClass: 'text-cyan-300 border-cyan-400/35 bg-cyan-500/15',
  },
  'moderation-and-appeals': {
    icon: ShieldCheck,
    accentClass: 'text-indigo-300 border-indigo-400/35 bg-indigo-500/15',
  },
  'enforcement-sanctions': {
    icon: Gavel,
    accentClass: 'text-fuchsia-300 border-fuchsia-400/35 bg-fuchsia-500/15',
  },
};

interface CommunityGuidelinesViewProps {
  onBack?: () => void;
  backLabel?: string;
}

export const CommunityGuidelinesView: React.FC<CommunityGuidelinesViewProps> = ({
  onBack,
  backLabel,
}) => {
  const { t, language, fmt } = useI18n();
  const guidelines = t.communityGuidelines;
  const [searchQuery, setSearchQuery] = useState('');

  const filteredSections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return guidelines.sections;
    return guidelines.sections.filter(
      (section) =>
        section.title.toLowerCase().includes(q) ||
        section.subtitle.toLowerCase().includes(q) ||
        section.summary.toLowerCase().includes(q) ||
        section.details.some((d) => d.toLowerCase().includes(q)) ||
        section.allowedExamples.some((e) => e.toLowerCase().includes(q)) ||
        section.prohibitedExamples.some((e) => e.toLowerCase().includes(q))
    );
  }, [guidelines.sections, searchQuery]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(`jivlaw-guideline-${id}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const resolvedBackLabel = backLabel || guidelines.defaultBackLabel;

  return (
    <div data-testid="community-guidelines-view" data-language={language} className="space-y-4">
      {/* Hero Banner Community Guidelines */}
      <div className="rounded-3xl holo-glass holo-border p-5 sm:p-6 relative overflow-hidden shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_20px_44px_-16px_rgba(34,211,238,0.3)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-10 w-44 h-44 rounded-full bg-gradient-to-tr from-cyan-400/20 via-purple-500/20 to-pink-500/20 blur-2xl"
        />
        <div className="relative flex flex-col sm:flex-row sm:items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-400/30 via-sky-500/25 to-purple-500/30 border border-cyan-300/45 flex items-center justify-center shrink-0 shadow-[0_8px_20px_rgba(34,211,238,0.22)]">
            <ShieldCheck className="w-6 h-6 text-cyan-200" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-lg bg-cyan-500/20 border border-cyan-300/35 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-200">
                <UserCheck className="w-3.5 h-3.5" />
                {guidelines.heroBadge}
              </span>
              <span className="text-[11px] text-slate-300">{guidelines.heroOfficialUpdate}</span>
            </div>
            <h1 className="mt-2 font-display text-xl sm:text-2xl font-bold text-white tracking-tight">
              {guidelines.heroTitle}
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-slate-200 leading-relaxed">
              {guidelines.heroDescription}
            </p>
          </div>
        </div>

        {/* Search Topics */}
        <div className="mt-4 relative">
          <Search className="w-4 h-4 text-cyan-300 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={guidelines.searchPlaceholder}
            aria-label={guidelines.searchAria}
            data-testid="guidelines-search-input"
            className="w-full min-h-[44px] rounded-2xl bg-slate-950/55 border border-white/15 ps-10 pe-10 text-xs sm:text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400 transition"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label={guidelines.clearSearchAria}
              className="absolute end-2 top-1/2 -translate-y-1/2 p-2 text-slate-300 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Quick Navigation Table of Contents */}
      {!searchQuery && (
        <div className="rounded-3xl holo-glass holo-border p-4 sm:p-5 space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-cyan-200">
            {fmt(guidelines.quickNavHeading, { count: guidelines.sections.length })}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {guidelines.sections.map((sec) => {
              const Icon = SECTION_STYLE_META[sec.id].icon;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => scrollToSection(sec.id)}
                  className="min-h-[44px] px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-white/12 border border-white/10 text-start flex items-center gap-2.5 transition"
                >
                  <span className="text-[11px] font-mono font-bold text-cyan-300 shrink-0">
                    {sec.number}
                  </span>
                  <Icon className="w-3.5 h-3.5 text-slate-200 shrink-0" />
                  <span className="text-xs font-medium text-slate-100 line-clamp-1">
                    {sec.title}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Full Policy Sections */}
      {filteredSections.length === 0 ? (
        <div className="rounded-3xl holo-glass holo-border p-8 text-center space-y-2">
          <p className="text-sm font-semibold text-white">{guidelines.emptySearchTitle}</p>
          <p className="text-xs text-slate-300">{guidelines.emptySearchHint}</p>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="mt-2 min-h-[40px] px-4 rounded-xl crystal-btn text-xs font-bold text-slate-950"
          >
            {guidelines.showAllCategoriesBtn}
          </button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredSections.map((section) => {
            const meta = SECTION_STYLE_META[section.id];
            const Icon = meta.icon;
            return (
              <article
                key={section.id}
                id={`jivlaw-guideline-${section.id}`}
                data-testid={`guideline-section-${section.id}`}
                className="rounded-3xl holo-glass holo-border p-4 sm:p-6 space-y-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_14px_34px_-16px_rgba(56,189,248,0.2)] scroll-mt-20"
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 ${meta.accentClass}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="text-[11px] font-mono font-bold text-cyan-300">
                      {guidelines.sectionPrefix} {section.number}
                    </span>
                    <h2 className="font-display text-base sm:text-lg font-bold text-white leading-snug">
                      {section.title}
                    </h2>
                    <p className="mt-0.5 text-xs text-sky-200/85">{section.subtitle}</p>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-100 leading-relaxed">
                  {section.summary}
                </p>

                <ul className="space-y-2 rounded-2xl bg-slate-950/45 border border-white/10 p-3.5 sm:p-4">
                  {section.details.map((detail, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-xs sm:text-[13px] text-slate-200 leading-relaxed"
                    >
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0" />
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {section.allowedExamples.length > 0 && (
                    <div className="rounded-2xl border border-emerald-400/25 bg-emerald-500/10 p-3.5 space-y-2">
                      <p className="text-xs font-bold text-emerald-200 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                        <span>{guidelines.allowedExamplesTitle}</span>
                      </p>
                      <ul className="space-y-1.5 text-xs text-emerald-50/90 leading-relaxed">
                        {section.allowedExamples.map((ex, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-emerald-300 font-bold">•</span>
                            <span>{ex}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {section.prohibitedExamples.length > 0 && (
                    <div className="rounded-2xl border border-rose-400/25 bg-rose-500/10 p-3.5 space-y-2">
                      <p className="text-xs font-bold text-rose-200 flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4 text-rose-300 shrink-0" />
                        <span>{guidelines.prohibitedExamplesTitle}</span>
                      </p>
                      <ul className="space-y-1.5 text-xs text-rose-50/90 leading-relaxed">
                        {section.prohibitedExamples.map((ex, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-rose-300 font-bold">•</span>
                            <span>{ex}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Footer Commitment & Back Button */}
      <div className="rounded-3xl holo-glass holo-border p-4 sm:p-5 text-center space-y-3">
        <p className="text-xs text-slate-300 leading-relaxed">{guidelines.footerCommitment}</p>
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {guidelines.sections.length > 0 && (
            <button
              type="button"
              onClick={() => scrollToSection(guidelines.sections[0].id)}
              className="min-h-[44px] px-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-cyan-200 inline-flex items-center gap-1.5 transition"
            >
              <ArrowUp className="w-4 h-4" />
              <span>{guidelines.backToTopBtn}</span>
            </button>
          )}
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              data-testid="guidelines-bottom-back-btn"
              className="min-h-[44px] px-5 rounded-xl crystal-btn text-xs font-bold text-slate-950 transition"
            >
              {resolvedBackLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
