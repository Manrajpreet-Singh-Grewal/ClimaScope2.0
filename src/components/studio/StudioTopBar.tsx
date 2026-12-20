import { motion } from 'framer-motion';
import { ArrowLeft, Calculator, Download, Eye, Globe2, Orbit, SearchCheck, Clock } from 'lucide-react';
import type { Language } from '../../../lib/schemas';
import { UI_LABELS } from '../../../lib/i18n/labels';
import { Logo } from '../ui/Logo';

export type StudioTab = 'claim' | 'timemachine' | 'live';

interface StudioTopBarProps {
  activeTab: StudioTab;
  onChangeTab: (tab: StudioTab) => void;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  onBackHome: () => void;
  onOpenMath: () => void;
  onOpenHonesty: () => void;
  onOpenExport: () => void;
  canExport: boolean;
}

const LANGUAGES: Array<{ id: Language; label: string }> = [
  { id: 'en', label: 'EN' },
  { id: 'hi', label: 'HI' },
  { id: 'pa', label: 'PA' },
];

export function StudioTopBar({
  activeTab,
  onChangeTab,
  language,
  onChangeLanguage,
  onBackHome,
  onOpenMath,
  onOpenHonesty,
  onOpenExport,
  canExport,
}: StudioTopBarProps) {
  const t = UI_LABELS[language];

  const tabs: Array<{ id: StudioTab; label: string; icon: typeof SearchCheck }> = [
    { id: 'claim', label: t.tabClaim, icon: SearchCheck },
    { id: 'timemachine', label: t.tabTimeMachine, icon: Clock },
    { id: 'live', label: t.tabLive, icon: Orbit },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#04070D]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        {/* Left: Back + Brand */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#0A101D] px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-600 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t.backHome}</span>
          </button>
          <div className="flex items-center gap-2 shrink-0">
            <Logo size={24} />
            <span className="font-display text-base font-semibold tracking-tight text-[#F8FAFC] whitespace-nowrap">
              {t.appName}
            </span>
          </div>
        </div>

        {/* Center: Mode Tabs with shared layoutId */}
        <nav
          aria-label="Studio workspace modes"
          className="flex items-center gap-1 rounded-xl border border-slate-800/90 bg-[#0A101D] p-1 order-3 w-full sm:order-2 sm:w-auto overflow-x-auto"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChangeTab(tab.id)}
                className={`relative inline-flex flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active ? 'text-[#04070D]' : 'text-slate-300 hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="studioModeTab"
                    className="absolute inset-0 rounded-lg bg-[#22D3EE]"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
                <Icon className="relative z-10 h-3.5 w-3.5" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right: Language + Audit Drawers + Export */}
        <div className="flex items-center gap-2 order-2 sm:order-3 shrink-0">
          <div
            role="group"
            aria-label="Language selector"
            className="inline-flex items-center gap-0.5 rounded-lg border border-slate-800 bg-[#0A101D] p-0.5"
          >
            <Globe2 className="ml-1.5 mr-0.5 h-3.5 w-3.5 text-slate-400 hidden md:block" aria-hidden="true" />
            {LANGUAGES.map((lang) => {
              const active = language === lang.id;
              return (
                <button
                  key={lang.id}
                  type="button"
                  onClick={() => onChangeLanguage(lang.id)}
                  className={`relative rounded-md px-2 py-1 font-mono text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'text-[#04070D]' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="studioLangPill"
                      className="absolute inset-0 rounded-md bg-slate-100"
                      transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                    />
                  )}
                  <span className="relative z-10">{lang.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onOpenMath}
            aria-label={t.showMath}
            title={t.showMath}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#0A101D] px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-400/50 hover:text-cyan-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Calculator className="h-3.5 w-3.5 text-cyan-300" />
            <span className="hidden xl:inline">{t.showMath}</span>
          </button>

          <button
            type="button"
            onClick={onOpenHonesty}
            aria-label={t.dataHonesty}
            title={t.dataHonesty}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#0A101D] px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-amber-400/50 hover:text-amber-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5 text-amber-300" />
            <span className="hidden xl:inline">{t.dataHonesty}</span>
          </button>

          <button
            type="button"
            onClick={onOpenExport}
            disabled={!canExport}
            aria-label={t.exportCard}
            title={t.exportCard}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-100 hover:border-emerald-400/50 hover:text-emerald-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-emerald-300" />
            <span className="hidden lg:inline">{t.exportCard}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
