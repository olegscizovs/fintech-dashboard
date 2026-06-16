'use client';

import React from 'react';
import { Transaction } from '../types';
import { useLocalization } from './useLocalization';
import { padZero } from '../lib/constants';

export interface ChartGroup {
  date: string;
  income: number;
  expense: number;
  sortKey?: string;
}

export function useChartData(transactions: Transaction[]) {
  const { formatDate, config } = useLocalization();

  const sortedTransactions = React.useMemo(() => {
    return [...transactions].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [transactions]);

  const isMonthly = React.useMemo(() => {
    const uniqueDays = new Set(sortedTransactions.map(tx => tx.date.split('T')[0]));
    return uniqueDays.size > 15;
  }, [sortedTransactions]);

  const chartData = React.useMemo(() => {
    if (isMonthly) {
      const groups: Record<string, ChartGroup> = {};
      sortedTransactions.forEach(tx => {
        const d = new Date(tx.date);
        if (isNaN(d.getTime())) return;
        const year = d.getFullYear();
        const month = padZero(d.getMonth() + 1);
        const monthKey = `${year}-${month}`;
        const dayStr = `${year}-${month}-01T00:00:00.000Z`;

        if (!groups[monthKey]) {
          groups[monthKey] = { date: dayStr, income: 0, expense: 0, sortKey: monthKey };
        }
        if (tx.type === 'INCOME') {
          groups[monthKey].income += tx.amount;
        } else {
          groups[monthKey].expense += tx.amount;
        }
      });
      return Object.values(groups).sort((a, b) => (a.sortKey || '').localeCompare(b.sortKey || ''));
    } else {
      const groups: Record<string, ChartGroup> = {};
      sortedTransactions.forEach(tx => {
        const day = tx.date.split('T')[0];
        if (!groups[day]) groups[day] = { date: day, income: 0, expense: 0 };
        if (tx.type === 'INCOME') groups[day].income += tx.amount;
        else groups[day].expense += tx.amount;
      });
      return Object.values(groups);
    }
  }, [sortedTransactions, isMonthly]);

  const formatChartDate = React.useCallback((val: string) => {
    if (!val) return '';
    const d = new Date(val);
    if (isNaN(d.getTime())) return val;
    if (isMonthly) {
      try {
        return d.toLocaleDateString(config.locale, { month: 'short', year: 'numeric' });
      } catch (_) {
        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        return `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
      }
    }
    return formatDate(val);
  }, [isMonthly, config.locale, formatDate]);

  return { isMonthly, chartData, formatChartDate };
}
