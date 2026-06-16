import React from 'react';
import { useLocalization } from '../hooks/useLocalization';
import { Wallet, ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface CardsProps {
  balance: number;
  income: number;
  expense: number;
}

export default function DashboardCards({ balance, income, expense }: CardsProps) {
  const { formatCurrency, t } = useLocalization();

  const cards = React.useMemo(() => [
    {
      title: t('bal'),
      value: formatCurrency(balance),
      icon: Wallet,
      color: "text-[var(--accent-gold)]",
      bgColor: "bg-[var(--accent-gold)]/10"
    },
    {
      title: t('totalInc'),
      value: formatCurrency(income),
      icon: ArrowUpRight,
      color: "text-emerald-400",
      bgColor: "bg-emerald-500/10"
    },
    {
      title: t('totalExp'),
      value: formatCurrency(expense),
      icon: ArrowDownRight,
      color: "text-[var(--accent-red)]",
      bgColor: "bg-[var(--accent-red)]/10"
    }
  ], [balance, income, expense, formatCurrency, t]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div key={card.title} className="glass-panel glass-panel-hover p-6 rounded-2xl flex items-center justify-between">
            <div>
              <p className="text-sm text-zinc-400 font-medium tracking-wide uppercase">{card.title}</p>
              <h3 className="text-2xl md:text-3xl font-bold mt-2 font-mono tracking-tight">{card.value}</h3>
            </div>
            <div className={`p-4 rounded-xl ${card.bgColor} ${card.color}`}>
              <Icon className="h-6 w-6" />
            </div>
          </div>
        );
      })}
    </div>
  );
}
