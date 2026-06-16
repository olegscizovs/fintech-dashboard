'use client';

import React from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Transaction } from '../types';
import { useLocalization } from '../hooks/useLocalization';
import { useChartData } from '../hooks/useChartData';
import { Search, Calendar, ChevronLeft, ChevronRight, RefreshCw, Clock } from 'lucide-react';
import { padZero } from '../lib/constants';

interface SumAnalysisChartProps {
  transactions: Transaction[];
  balance: number;
  income: number;
  expense: number;
  search: string;
  setSearch: (val: string) => void;
  fromDate: string;
  setFromDate: (val: string) => void;
  tillDate: string;
  setTillDate: (val: string) => void;
  onPrevMonth: () => void;
  onCurrMonth: () => void;
  onNextMonth: () => void;
}

export default function SumAnalysisChart({
  transactions, balance, income, expense,
  search, setSearch, fromDate, setFromDate, tillDate, setTillDate,
  onPrevMonth, onCurrMonth, onNextMonth
}: SumAnalysisChartProps) {
  const { formatDate, formatCurrency, t, config, parseDate, maskDate } = useLocalization();

  const [localFrom, setLocalFrom] = React.useState('');
  const [localTill, setLocalTill] = React.useState('');
  const [currentTime, setCurrentTime] = React.useState('');

  React.useEffect(() => {
    const updateTimer = () => {
      const now = new Date();
      const dateFormatted = formatDate(now);
      const timeFormatted = now.toLocaleTimeString(config.locale, { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      setCurrentTime(`${dateFormatted} ${timeFormatted}`);
    };
    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [config.locale, config.dateFormat, formatDate]);

  React.useEffect(() => {
    setLocalFrom(fromDate ? formatDate(fromDate) : '');
  }, [fromDate, config.dateFormat, formatDate]);

  React.useEffect(() => {
    setLocalTill(tillDate ? formatDate(tillDate) : '');
  }, [tillDate, config.dateFormat, formatDate]);

  const handleDateChange = (val: string, type: 'from' | 'till') => {
    const masked = maskDate(val);

    if (type === 'from') {
      setLocalFrom(masked);
      if (!masked.trim()) {
        setFromDate('');
        return;
      }
      const parsed = parseDate(masked);
      if (parsed) {
        setFromDate(`${parsed.getFullYear()}-${padZero(parsed.getMonth() + 1)}-${padZero(parsed.getDate())}`);
      }
    } else {
      setLocalTill(masked);
      if (!masked.trim()) {
        setTillDate('');
        return;
      }
      const parsed = parseDate(masked);
      if (parsed) {
        setTillDate(`${parsed.getFullYear()}-${padZero(parsed.getMonth() + 1)}-${padZero(parsed.getDate())}`);
      }
    }
  };

  const { isMonthly, chartData, formatChartDate } = useChartData(transactions);

  return (
    <div className="glass-panel p-6 rounded-2xl flex flex-col space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-3">
        <div>
          <h3 className="text-lg font-bold text-zinc-200 font-mono">{t('sumAnalysis')}</h3>
          <p className="text-xs text-zinc-400 font-mono mt-0.5">{t('sumAnalysisSub')}</p>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-zinc-400 font-mono">
          <Clock className="h-3.5 w-3.5 text-[var(--accent-gold)] animate-pulse" />
          <span>{currentTime}</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 bg-zinc-900/60 p-3 rounded-xl border border-white/5 text-center font-mono">
        <div>
          <span className="text-xs text-zinc-400 uppercase">{t('inc')}</span>
          <p className="text-sm font-bold text-emerald-400 mt-0.5">{formatCurrency(income)}</p>
        </div>
        <div>
          <span className="text-xs text-zinc-400 uppercase">{t('exp')}</span>
          <p className="text-sm font-bold text-[var(--accent-red)] mt-0.5">{formatCurrency(expense)}</p>
        </div>
        <div>
          <span className="text-xs text-zinc-400 uppercase">{t('total')}</span>
          <p className="text-sm font-bold text-[var(--accent-gold)] mt-0.5">{formatCurrency(balance)}</p>
        </div>
      </div>

      <div className="w-full h-[180px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
            <defs>
              <linearGradient id="colorInc" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--accent-gold)" stopOpacity={0.2} />
                <stop offset="95%" stopColor="var(--accent-gold)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorExp" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--accent-red)" stopOpacity={0.2} />
                <stop offset="95%" stopColor="var(--accent-red)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
            <XAxis dataKey="date" stroke="#71717a" fontSize={9} tickFormatter={val => formatChartDate(val)} />
            <YAxis stroke="#71717a" fontSize={9} tickFormatter={val => formatCurrency(val)} />
            <Tooltip contentStyle={{ backgroundColor: '#16161a', borderColor: 'rgba(212, 175, 55, 0.15)', borderRadius: '8px', fontSize: '11px' }} formatter={(val: number) => [formatCurrency(val), '']} labelFormatter={val => formatChartDate(val)} />
            <Area type="monotone" dataKey="income" stroke="var(--accent-gold)" fill="url(#colorInc)" strokeWidth={1.5} />
            <Area type="monotone" dataKey="expense" stroke="var(--accent-red)" fill="url(#colorExp)" strokeWidth={1.5} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="border-t border-white/5 pt-4">
        <div className="flex flex-wrap items-center gap-4 bg-zinc-900/40 p-3 rounded-xl border border-white/5">
          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="text-zinc-400">{t('from')}:</span>
            <input type="text" value={localFrom} onChange={e => handleDateChange(e.target.value, 'from')} placeholder={config.dateFormat} className="w-28 bg-zinc-900 border border-white/10 rounded px-2.5 py-1 text-xs text-zinc-200 outline-none font-mono" />
          </div>
          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="text-zinc-400">{t('till')}:</span>
            <input type="text" value={localTill} onChange={e => handleDateChange(e.target.value, 'till')} placeholder={config.dateFormat} className="w-28 bg-zinc-900 border border-white/10 rounded px-2.5 py-1 text-xs text-zinc-200 outline-none font-mono" />
          </div>
          <div className="h-5 w-px bg-white/10 hidden lg:block" />
          <div className="flex flex-wrap items-center gap-2 flex-1 justify-between">
            <div className="flex items-center gap-2">
              <button onClick={onPrevMonth} className="flex items-center gap-1 px-3 py-1.5 rounded bg-white/5 hover:bg-white/10 text-xs text-zinc-300 font-semibold cursor-pointer"><ChevronLeft className="h-3.5 w-3.5" /> {t('prevM')}</button>
              <button onClick={onCurrMonth} className="flex items-center gap-1 px-3 py-1.5 rounded bg-[var(--accent-gold)]/10 hover:bg-[var(--accent-gold)]/20 text-xs text-[var(--accent-gold)] font-bold cursor-pointer"><RefreshCw className="h-3.5 w-3.5" /> {t('currM')}</button>
              <button onClick={onNextMonth} className="flex items-center gap-1 px-3 py-1.5 rounded bg-white/5 hover:bg-white/10 text-xs text-zinc-400 font-semibold cursor-pointer">{t('nextM')} <ChevronRight className="h-3.5 w-3.5" /></button>
            </div>
            <div className="relative w-full sm:w-60">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-zinc-500" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder={t('filterCatPlaceholder')} className="w-full bg-zinc-900 border border-white/10 rounded-lg pl-8 pr-3 py-1.5 text-xs text-zinc-200 focus:border-[var(--accent-gold)] outline-none font-mono" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
