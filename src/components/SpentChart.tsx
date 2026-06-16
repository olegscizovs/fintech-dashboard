'use client';

import React from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Transaction } from '../types';
import { useLocalization } from '../hooks/useLocalization';
import { useChartData } from '../hooks/useChartData';

interface SpentChartProps {
  transactions: Transaction[];
}

export default function SpentChart({ transactions }: SpentChartProps) {
  const { formatCurrency, t } = useLocalization();
  const { isMonthly, chartData, formatChartDate } = useChartData(transactions);

  return (
    <div className="glass-panel p-6 rounded-2xl h-[350px] flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-zinc-100">{t('trend')}</h3>
          <p className="text-xs text-zinc-400">{t('trendSub')}</p>
        </div>
      </div>

      <div className="w-full h-[260px]">
        {chartData.length === 0 ? (
          <div className="h-full flex items-center justify-center text-zinc-500 text-sm">
            {t('noTxRecords')}
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--accent-gold)" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="var(--accent-gold)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--accent-red)" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="var(--accent-red)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis
                dataKey="date"
                stroke="#71717a"
                fontSize={10}
                tickFormatter={(val) => formatChartDate(val)}
              />
              <YAxis stroke="#71717a" fontSize={10} tickFormatter={(val) => formatCurrency(val)} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#16161a',
                  borderColor: 'rgba(212, 175, 55, 0.15)',
                  borderRadius: '12px',
                  color: '#f8fafc',
                }}
                formatter={(value: number) => [formatCurrency(value), '']}
                labelFormatter={(label) => formatChartDate(label)}
              />
              <Area
                type="monotone"
                dataKey="income"
                stroke="var(--accent-gold)"
                fillOpacity={1}
                fill="url(#colorIncome)"
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="expense"
                stroke="var(--accent-red)"
                fillOpacity={1}
                fill="url(#colorExpense)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
