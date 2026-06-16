'use client';

import React, { useState } from 'react';
import { Transaction } from '../types';
import { useLocalization } from '../hooks/useLocalization';
import { generateTransactionsPDF } from '../lib/pdfGenerator';
import { Download, CheckCircle } from 'lucide-react';

interface MonthlyExportCardProps {
  monthLabel: string;
  transactions: Transaction[];
}

export default function MonthlyExportCard({ monthLabel, transactions }: MonthlyExportCardProps) {
  const { formatDate, formatCurrency, t, config } = useLocalization();
  const [downloading, setDownloading] = useState(false);
  const [signed, setSigned] = useState(false);

  const incomes = React.useMemo(() => transactions.filter(t => t.type === 'INCOME'), [transactions]);
  const expenses = React.useMemo(() => transactions.filter(t => t.type === 'EXPENSE'), [transactions]);

  const handleDownload = async () => {
    setDownloading(true);
    setSigned(false);
    try {
      await generateTransactionsPDF(transactions, t, config.locale);
      setSigned(true);
      setTimeout(() => setSigned(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setDownloading(false);
    }
  };

  const formatTime = (isoStr: string) => {
    const parts = isoStr.split('T');
    if (parts.length < 2) return '';
    return parts[1].substring(0, 5);
  };

  const renderColumn = (list: Transaction[], isInc: boolean) => (
    <div className="flex-1 min-w-[200px] bg-zinc-900/40 p-3 rounded-xl border border-white/5 space-y-2">
      <h5 className={`text-xs font-bold font-mono uppercase border-b border-white/5 pb-1 ${isInc ? 'text-emerald-400' : 'text-[var(--accent-red)]'}`}>
        {isInc ? t('inc') : t('exp')}
      </h5>
      <ul className="space-y-2 max-h-48 overflow-y-auto">
        {list.map(tx => (
          <li key={tx.id} className="flex justify-between items-center text-xs hover:bg-white/5 p-1 rounded font-mono">
            <div className="flex flex-col text-left">
              <span className="text-zinc-200 truncate max-w-[130px] font-semibold">{tx.category}</span>
              <span className="text-[10px] text-zinc-500">{formatDate(tx.date)} {formatTime(tx.date)}</span>
            </div>
            <span className={isInc ? 'text-emerald-400 font-bold' : 'text-[var(--accent-red)] font-bold'}>
              {formatCurrency(tx.amount)}
            </span>
          </li>
        ))}
        {list.length === 0 && <span className="text-xs text-zinc-500 block text-center py-2">{t('noRecordsLabel')}</span>}
      </ul>
    </div>
  );

  return (
    <div className="glass-panel p-5 rounded-2xl flex flex-col space-y-4">
      <div className="flex items-center justify-between border-b border-white/5 pb-2">
        <h4 className="text-base font-bold text-zinc-100 font-mono">{monthLabel}</h4>
        <button
          onClick={handleDownload}
          disabled={downloading || transactions.length === 0}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#e5c158] hover:bg-yellow-500 text-black font-bold text-xs transition-all disabled:opacity-50 cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" />
          {downloading ? t('expBtnL').split(' ')[0] : t('downloadPdf')}
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        {renderColumn(incomes, true)}
        {renderColumn(expenses, false)}
      </div>

      {signed && (
        <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-mono">
          <CheckCircle className="h-3.5 w-3.5" />
          <span>{t('telemetryVerified')}</span>
        </div>
      )}
    </div>
  );
}
