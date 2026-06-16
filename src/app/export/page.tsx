'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useTransactions } from '@/hooks/useTransactions';
import { useLocalization } from '@/hooks/useLocalization';
import MonthlyExportCard from '@/components/MonthlyExportCard';
import BackToTop from '@/components/BackToTop';
import { generateTransactionsPDF } from '@/lib/pdfGenerator';
import { FileDown, Calendar, CheckSquare, Square, Download, Loader2 } from 'lucide-react';
import { Transaction } from '@/types';

export default function ExportPage() {
  const { transactions, loading } = useTransactions();
  const { t, config } = useLocalization();

  const getLocalizedMonthName = React.useCallback((mIndex: number, format: 'long' | 'short') => {
    const date = new Date(2000, mIndex, 1);
    try {
      return date.toLocaleString(config.locale, { month: format });
    } catch (_) {
      const fallbackMonths = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      return fallbackMonths[mIndex];
    }
  }, [config.locale]);

  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [selectedMonths, setSelectedMonths] = useState<Set<number>>(new Set());
  const [masterDownloading, setMasterDownloading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const availableYears = useMemo(() => {
    const yearsSet = new Set<number>();
    transactions.forEach(t => {
      const y = new Date(t.date).getFullYear();
      if (!isNaN(y)) yearsSet.add(y);
    });
    if (yearsSet.size === 0) {
      yearsSet.add(new Date().getFullYear());
    }
    return Array.from(yearsSet).sort((a, b) => b - a);
  }, [transactions]);

  useEffect(() => {
    if (availableYears.length > 0 && selectedYear !== -1 && !availableYears.includes(selectedYear)) {
      setSelectedYear(availableYears[0]);
    }
  }, [availableYears, selectedYear]);

  useEffect(() => {
    setSelectedMonths(new Set(Array.from({ length: 12 }, (_, i) => i)));
  }, []);

  const toggleMonth = (mIndex: number) => {
    const next = new Set(selectedMonths);
    if (next.has(mIndex)) next.delete(mIndex);
    else next.add(mIndex);
    setSelectedMonths(next);
  };

  const setActualMonth = () => {
    const now = new Date();
    setSelectedYear(now.getFullYear());
    setSelectedMonths(new Set([now.getMonth()]));
  };

  const setActualYear = () => {
    setSelectedYear(new Date().getFullYear());
    setSelectedMonths(new Set(Array.from({ length: 12 }, (_, i) => i)));
  };

  const setAllMonthsOfSelectedYear = () => {
    setSelectedMonths(new Set(Array.from({ length: 12 }, (_, i) => i)));
  };

  const setAllYearsAndMonths = () => {
    setSelectedYear(-1);
    setSelectedMonths(new Set(Array.from({ length: 12 }, (_, i) => i)));
  };

  const setAllYears = () => {
    setSelectedYear(-1);
  };

  const grouped = useMemo(() => {
    const res: Record<string, { label: string; transactions: Transaction[]; key: number; year: number }> = {};
    transactions.forEach(t => {
      const d = new Date(t.date);
      const y = d.getFullYear();
      const m = d.getMonth();
      const matchYear = selectedYear === -1 || y === selectedYear;
      if (matchYear && selectedMonths.has(m)) {
        const label = `${getLocalizedMonthName(m, 'long')} ${y}`;
        const groupKey = `${y}-${m}`;
        if (!res[groupKey]) res[groupKey] = { label, transactions: [], key: m, year: y };
        res[groupKey].transactions.push(t);
      }
    });
    return Object.values(res).sort((a, b) => {
      if (b.year !== a.year) return b.year - a.year;
      return b.key - a.key;
    });
  }, [transactions, selectedYear, selectedMonths, config.locale]);

  const allFiltered = useMemo(() => grouped.flatMap(g => g.transactions), [grouped]);

  const handleMasterDownload = async () => {
    if (allFiltered.length === 0) return;
    setMasterDownloading(true);
    try { await generateTransactionsPDF(allFiltered, t, config.locale); } catch (_) {}
    setMasterDownloading(false);
  };

  if (!mounted || (loading && transactions.length === 0)) {
    return (
      <div className="flex h-[80vh] w-full items-center justify-center">
        <Loader2 className="h-8 w-8 text-[var(--accent-gold)] animate-spin" suppressHydrationWarning />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-100 font-mono flex items-center gap-2">
            <FileDown className="h-8 w-8 text-[#e5c158]" />
            {t('pdfExport')}
          </h1>
          <p className="text-sm text-zinc-400 mt-1">{t('pdfExportSub')}</p>
        </div>
        {mounted ? (
          <button
            onClick={handleMasterDownload}
            disabled={masterDownloading || allFiltered.length === 0}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#e5c158] to-yellow-600 hover:from-yellow-600 hover:to-[#e5c158] text-black font-bold text-sm transition-all disabled:opacity-50 cursor-pointer"
          >
            <Download className="h-4 w-4" />
            {masterDownloading ? t('expBtnL') : t('masterPdf')}
          </button>
        ) : (
          <div className="h-[40px] w-[200px] bg-zinc-900/40 border border-white/5 rounded-xl animate-pulse" />
        )}
      </div>

      <div className="glass-panel p-6 rounded-2xl space-y-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-3">
            <Calendar className="h-5 w-5 text-[#e5c158]" />
            <select value={selectedYear} onChange={e => setSelectedYear(parseInt(e.target.value))} className="bg-zinc-900 border border-white/10 rounded-xl px-4 py-2 text-sm text-zinc-200 focus:border-[#e5c158] outline-none cursor-pointer font-mono">
              <option value="-1">{t('allYears')}</option>
              {availableYears.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={setActualMonth} className="px-3 py-1.5 rounded bg-white/5 hover:bg-white/10 text-[10px] text-zinc-300 font-semibold cursor-pointer">{t('actMonth')}</button>
            <button onClick={setActualYear} className="px-3 py-1.5 rounded bg-white/5 hover:bg-white/10 text-[10px] text-zinc-300 font-semibold cursor-pointer">{t('actYear')}</button>
            <button onClick={setAllMonthsOfSelectedYear} className="px-3 py-1.5 rounded bg-white/5 hover:bg-white/10 text-[10px] text-zinc-300 font-semibold cursor-pointer">{t('allMonths')}</button>
            <button onClick={setAllYears} className="px-3 py-1.5 rounded bg-white/5 hover:bg-white/10 text-[10px] text-zinc-300 font-semibold cursor-pointer">{t('allYears')}</button>
            <button onClick={setAllYearsAndMonths} className="px-3 py-1.5 rounded bg-[#e5c158]/10 hover:bg-[#e5c158]/20 text-[10px] text-[#e5c158] font-bold cursor-pointer">{t('all')}</button>
            <button onClick={() => setSelectedMonths(new Set())} className="px-3 py-1.5 rounded bg-white/5 hover:bg-white/10 text-[10px] text-zinc-300 font-semibold cursor-pointer">{t('clear')}</button>
          </div>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2 pt-2 border-t border-white/5">
          {Array.from({ length: 12 }, (_, mIdx) => {
            const active = selectedMonths.has(mIdx);
            const shortName = getLocalizedMonthName(mIdx, 'short');
            return (
              <button key={mIdx} onClick={() => toggleMonth(mIdx)} className={`flex items-center justify-between p-2.5 rounded-xl border text-[11px] font-mono cursor-pointer transition-all ${
                active ? 'bg-[#e5c158]/10 border-[#e5c158] text-[#e5c158] font-bold' : 'bg-zinc-900/40 border-white/5 text-zinc-400'
              }`}>
                <span>{shortName}</span>
                {active ? <CheckSquare className="h-3.5 w-3.5" /> : <Square className="h-3.5 w-3.5" />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {grouped.map(group => (
          <MonthlyExportCard key={group.label} monthLabel={group.label} transactions={group.transactions} />
        ))}
        {grouped.length === 0 && (
          <div className="glass-panel p-12 text-center text-zinc-500 text-sm font-mono">{t('noRecords')}</div>
        )}
      </div>

      <BackToTop />
    </div>
  );
}
