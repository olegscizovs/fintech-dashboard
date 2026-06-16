'use client';

import React, { useState } from 'react';
import { Transaction } from '../types';
import { generateTransactionsPDF } from '../lib/pdfGenerator';
import { Download, CheckCircle, KeyRound, AlertTriangle, X } from 'lucide-react';
import { useLocalization } from '../hooks/useLocalization';

interface ExportButtonProps {
  transactions: Transaction[];
}

export default function ExportButton({ transactions }: ExportButtonProps) {
  const [exporting, setExporting] = useState(false);
  const [signatureMetrics, setSignatureMetrics] = useState<{ signature: string } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const { t, config } = useLocalization();

  const handleExport = async () => {
    setExporting(true);
    setSignatureMetrics(null);
    setErrorMsg(null);
    try {
      const result = await generateTransactionsPDF(transactions, t, config.locale);
      setSignatureMetrics(result);
    } catch (err) {
      const errorObj = err as Error;
      console.error("PDF Export failed:", errorObj);
      setErrorMsg(errorObj.message || t('pdfGenError'));
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="w-full flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h4 className="text-sm font-semibold text-zinc-200">{t('export')}</h4>
          <p className="text-xs text-zinc-400 mt-0.5">{t('exportSub')}</p>
        </div>
        <div className="flex items-center gap-4 shrink-0">
          <button
            onClick={handleExport}
            disabled={exporting || transactions.length === 0}
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#e5c158] to-yellow-600 hover:from-yellow-600 hover:to-[#e5c158] text-black font-semibold text-sm transition-all shadow-lg shadow-yellow-600/10 disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
          >
            <Download className="h-4 w-4" />
            {exporting ? t('expBtnL') : t('expBtn')}
          </button>
          {transactions.length === 0 && (
            <span className="text-xs text-zinc-500">{t('noDataExport')}</span>
          )}
        </div>
      </div>

      {errorMsg && (
        <div className="glass-panel p-4 rounded-xl border-[var(--accent-red)]/20 bg-[var(--accent-red)]/5 relative">
          <button
            onClick={() => setErrorMsg(null)}
            className="absolute top-2 right-2 p-1 text-zinc-400 hover:text-zinc-200 rounded cursor-pointer"
            aria-label="Close error"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="flex items-start gap-3 pr-6">
            <AlertTriangle className="h-5 w-5 text-[var(--accent-red)] shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-semibold text-[var(--accent-red)]">{t('exportFailure')}</h4>
              <p className="text-[10px] text-zinc-400 mt-1">{errorMsg}</p>
            </div>
          </div>
        </div>
      )}

      {signatureMetrics && (
        <div className="glass-panel p-4 rounded-xl border-emerald-500/20 bg-emerald-500/5 relative">
          <button
            onClick={() => setSignatureMetrics(null)}
            className="absolute top-2 right-2 p-1 text-zinc-400 hover:text-emerald-300 rounded cursor-pointer"
            aria-label="Close message"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="flex items-start gap-3 pr-6">
            <CheckCircle className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <h4 className="text-xs font-semibold text-emerald-300">{t('telemetrySigned')}</h4>
              <p className="text-[10px] text-zinc-400 mt-1">
                {t('telemetrySignedDesc')}
              </p>
              <div className="mt-2 flex items-center gap-1.5 text-[9px] font-mono bg-zinc-900/60 p-2 rounded border border-white/5 text-zinc-300 overflow-x-auto whitespace-pre-wrap break-all max-h-16">
                <KeyRound className="h-3 w-3 text-[var(--accent-gold)] shrink-0" />
                <span className="select-all">{signatureMetrics.signature}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
