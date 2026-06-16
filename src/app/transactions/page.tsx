'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useTransactions } from '@/hooks/useTransactions';
import HorizontalTxForm from '@/components/HorizontalTxForm';
import SumAnalysisChart from '@/components/SumAnalysisChart';
import DividedLedgerList from '@/components/DividedLedgerList';
import BackToTop from '@/components/BackToTop';
import { Loader2 } from 'lucide-react';
import { padZero } from '@/lib/constants';

export default function TransactionsPage() {
  const { transactions, loading, createTransaction, updateTransaction, deleteTransaction } = useTransactions();
  const [search, setSearch] = useState('');
  
  const [mounted, setMounted] = useState(false);
  
  const [fromDate, setFromDate] = useState('');
  const [tillDate, setTillDate] = useState('');

  const initMonthBounds = () => {
    const now = new Date();
    const first = new Date(now.getFullYear(), now.getMonth(), 1);
    const last = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    setFromDate(`${first.getFullYear()}-${padZero(first.getMonth() + 1)}-${padZero(first.getDate())}`);
    setTillDate(`${last.getFullYear()}-${padZero(last.getMonth() + 1)}-${padZero(last.getDate())}`);
  };

  useEffect(() => {
    setMounted(true);
    initMonthBounds();
  }, []);

  const handleShiftMonth = (direction: -1 | 1) => {
    const reference = fromDate || new Date().toISOString().split('T')[0];
    const [year, month] = reference.split('-').map(Number);
    const baseDate = new Date(year, month - 1, 1);
    const newFrom = new Date(baseDate.getFullYear(), baseDate.getMonth() + direction, 1);
    const newTill = new Date(newFrom.getFullYear(), newFrom.getMonth() + 1, 0);
    setFromDate(`${newFrom.getFullYear()}-${padZero(newFrom.getMonth() + 1)}-${padZero(newFrom.getDate())}`);
    setTillDate(`${newTill.getFullYear()}-${padZero(newTill.getMonth() + 1)}-${padZero(newTill.getDate())}`);
  };

  const filtered = useMemo(() => {
    return transactions.filter(t => {
      const matchSearch = t.category.toLowerCase().includes(search.toLowerCase());
      const txTime = new Date(t.date).getTime();
      const matchFrom = fromDate ? txTime >= new Date(fromDate + 'T00:00:00').getTime() : true;
      const matchTill = tillDate ? txTime <= new Date(tillDate + 'T23:59:59').getTime() : true;
      return matchSearch && matchFrom && matchTill;
    });
  }, [transactions, search, fromDate, tillDate]);

  const balance = useMemo(() => filtered.reduce((acc, t) => acc + (t.type === 'INCOME' ? t.amount : -t.amount), 0), [filtered]);
  const income = useMemo(() => filtered.reduce((acc, t) => acc + (t.type === 'INCOME' ? t.amount : 0), 0), [filtered]);
  const expense = useMemo(() => filtered.reduce((acc, t) => acc + (t.type === 'EXPENSE' ? t.amount : 0), 0), [filtered]);

  if (!mounted || (loading && transactions.length === 0)) {
    return (
      <div className="flex h-[80vh] w-full items-center justify-center">
        <Loader2 className="h-8 w-8 text-[var(--accent-gold)] animate-spin" suppressHydrationWarning />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 relative">
      <HorizontalTxForm onAdd={createTransaction} />
      
      <SumAnalysisChart
        transactions={filtered}
        balance={balance}
        income={income}
        expense={expense}
        search={search}
        setSearch={setSearch}
        fromDate={fromDate}
        setFromDate={setFromDate}
        tillDate={tillDate}
        setTillDate={setTillDate}
        onPrevMonth={() => handleShiftMonth(-1)}
        onCurrMonth={initMonthBounds}
        onNextMonth={() => handleShiftMonth(1)}
      />

      <DividedLedgerList
        transactions={filtered}
        onUpdate={updateTransaction}
        onDelete={deleteTransaction}
      />

      <BackToTop />
    </div>
  );
}
