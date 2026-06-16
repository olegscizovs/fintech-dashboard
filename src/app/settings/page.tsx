'use client';

import React from 'react';
import { useLocalization } from '@/hooks/useLocalization';
import { Globe, Calendar, Coins, Settings } from 'lucide-react';

export default function SettingsPage() {
  const { config, setLocale, setCurrency, setDateFormat, t } = useLocalization();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="space-y-8 max-w-2xl animate-pulse">
        <div>
          <div className="h-8 w-48 bg-zinc-800 rounded"></div>
          <div className="h-4 w-64 bg-zinc-800 rounded mt-2"></div>
        </div>
        <div className="glass-panel p-6 rounded-2xl h-64 bg-zinc-900/40 border border-white/5"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-2xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-100 flex items-center gap-2 font-mono">
          <Settings className="h-8 w-8 text-[var(--accent-gold)] animate-spin-slow" />
          {t('settings')}
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          {t('settingsSub')}
        </p>
      </div>

      <div className="glass-panel p-6 rounded-2xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/5">
          <div className="flex items-start gap-3">
            <Globe className="h-5 w-5 text-[var(--accent-gold)] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-zinc-200">{t('lang')}</h3>
              <p className="text-xs text-zinc-400 mt-0.5">{t('langSub')}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-1 bg-zinc-900/60 p-1 rounded-xl border border-white/5 shrink-0">
            <button
              onClick={() => setLocale('en-US')}
              className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                config.locale === 'en-US' ? 'bg-[var(--accent-gold)] text-black font-semibold' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              English (EN)
            </button>
            <button
              onClick={() => setLocale('de-DE')}
              className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                config.locale === 'de-DE' ? 'bg-[var(--accent-gold)] text-black font-semibold' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Deutsch (DE)
            </button>
            <button
              onClick={() => setLocale('ru-RU')}
              className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                config.locale === 'ru-RU' ? 'bg-[var(--accent-gold)] text-black font-semibold' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Русский (RU)
            </button>
            <button
              onClick={() => setLocale('es-ES')}
              className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                config.locale === 'es-ES' ? 'bg-[var(--accent-gold)] text-black font-semibold' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Español (ES)
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/5">
          <div className="flex items-start gap-3">
            <Coins className="h-5 w-5 text-[var(--accent-gold)] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-zinc-200">{t('curr')}</h3>
              <p className="text-xs text-zinc-400 mt-0.5">{t('currSub')}</p>
            </div>
          </div>
          <select
            value={config.currency}
            onChange={(e) => setCurrency(e.target.value as 'EUR' | 'USD' | 'GBP')}
            className="bg-zinc-900 border border-white/10 rounded-xl px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-[var(--accent-gold)] w-full sm:w-48 cursor-pointer"
          >
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
            <option value="GBP">GBP (£)</option>
          </select>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Calendar className="h-5 w-5 text-[var(--accent-gold)] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-zinc-200">{t('df')}</h3>
              <p className="text-xs text-zinc-400 mt-0.5">{t('dfSub')}</p>
            </div>
          </div>
          <select
            value={config.dateFormat}
            onChange={(e) => setDateFormat(e.target.value as 'DD/MM/YYYY' | 'YYYY/MM/DD')}
            className="bg-zinc-900 border border-white/10 rounded-xl px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-[var(--accent-gold)] w-full sm:w-48 cursor-pointer"
          >
            <option value="DD/MM/YYYY">DD/MM/YYYY</option>
            <option value="YYYY/MM/DD">YYYY/MM/DD</option>
          </select>
        </div>
      </div>
    </div>
  );
}
