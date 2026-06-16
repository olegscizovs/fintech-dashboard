'use client';

import React, { useState, useEffect } from 'react';
import { useLocalization } from '../hooks/useLocalization';
import { Plus } from 'lucide-react';

interface HorizontalTxFormProps {
  onAdd: (tx: { category: string; amount: number; type: 'INCOME' | 'EXPENSE'; date: string }) => Promise<void>;
}

export default function HorizontalTxForm({ onAdd }: HorizontalTxFormProps) {
  const { config, t, formatDate, parseDate, maskDate } = useLocalization();
  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'INCOME' | 'EXPENSE'>('EXPENSE');
  const [date, setDate] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setDate(formatDate(new Date().toISOString()));
  }, [config.dateFormat, formatDate]);

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDate(maskDate(e.target.value));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const numAmt = parseFloat(amount);
    if (isNaN(numAmt) || numAmt <= 0) {
      setErrorMsg(t('numericAmtError'));
      return;
    }
    
    let parsed: Date | null = null;
    if (date.trim()) {
      parsed = parseDate(date);
      if (!parsed) {
        setErrorMsg(`${t('formatMustMatch')} ${config.dateFormat}`);
        return;
      }
    } else {
      parsed = new Date();
    }

    try {
      await onAdd({
        category: category.trim(),
        amount: numAmt,
        type,
        date: parsed.toISOString()
      });
      setCategory('');
      setAmount('');
      setDate(formatDate(new Date().toISOString()));
    } catch (err) {
      const errorObj = err as Error;
      setErrorMsg(errorObj.message || t('errorTitle'));
    }
  };

  return (
    <div className="glass-panel p-4 rounded-xl flex flex-col space-y-2">
      <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-4">
        <div className="flex-1 min-w-[150px]">
          <label className="text-[11px] text-zinc-400 block mb-1 font-mono uppercase">{t('cat')}</label>
          <input value={category} onChange={(e) => setCategory(e.target.value)} className="w-full bg-zinc-900 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-zinc-200 focus:border-[var(--accent-gold)] outline-none" required />
        </div>
        <div className="w-28">
          <label className="text-[11px] text-zinc-400 block mb-1 font-mono uppercase">{t('amt')}</label>
          <input type="number" step="any" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full bg-zinc-900 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-zinc-200 focus:border-[var(--accent-gold)] outline-none font-mono" required />
        </div>
        <div className="w-28">
          <label className="text-[11px] text-zinc-400 block mb-1 font-mono uppercase">{t('type')}</label>
          <select value={type} onChange={(e) => setType(e.target.value as 'INCOME' | 'EXPENSE')} className="w-full bg-zinc-900 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-zinc-200 focus:border-[var(--accent-gold)] outline-none cursor-pointer">
            <option value="EXPENSE">{t('exp')}</option>
            <option value="INCOME">{t('inc')}</option>
          </select>
        </div>
        <div className="w-40">
          <label className="text-[11px] text-zinc-400 block mb-1 font-mono uppercase">{t('date')}</label>
          <input type="text" value={date} onChange={handleDateChange} placeholder={config.dateFormat} className="w-full bg-zinc-900 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-zinc-200 focus:border-[var(--accent-gold)] outline-none font-mono" required />
        </div>
        <button type="submit" className="px-4 py-2 rounded-lg bg-[var(--accent-gold)] hover:bg-yellow-500 text-black font-bold text-xs flex items-center gap-1 cursor-pointer shrink-0">
          <Plus className="h-3.5 w-3.5" />
          {t('saveRec')}
        </button>
      </form>
      {errorMsg && <p className="text-[11px] text-[var(--accent-red)] font-medium font-mono">{errorMsg}</p>}
    </div>
  );
}
