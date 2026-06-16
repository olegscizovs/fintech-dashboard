'use client';

import React from 'react';
import { useTransactions } from '@/hooks/useTransactions';
import DashboardCards from '@/components/DashboardCards';
import SpentChart from '@/components/SpentChart';
import ExportButton from '@/components/ExportButton';
import { Loader2 } from 'lucide-react';
import { useLocalization } from '@/hooks/useLocalization';

export default function DashboardPage() {
  const { transactions, loading, balance, income, expense } = useTransactions();
  const { t } = useLocalization();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || (loading && transactions.length === 0)) {
    return (
      <div className="flex h-[80vh] w-full items-center justify-center">
        <Loader2 className="h-8 w-8 text-[var(--accent-gold)] animate-spin" suppressHydrationWarning />
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-100 font-mono">
          {t('dbTitle')}
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          {t('dbSub')}
        </p>
      </div>

      <DashboardCards balance={balance} income={income} expense={expense} />

      <div className="grid grid-cols-1 gap-8">
        <SpentChart transactions={transactions} />
      </div>

      <div className="border-t border-white/5 pt-6">
        <ExportButton transactions={transactions} />
      </div>
    </div>
  );
}
