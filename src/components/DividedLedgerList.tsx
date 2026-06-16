'use client';

import React, { useState } from 'react';
import { useLocalization } from '../hooks/useLocalization';
import { Transaction } from '../types';
import { Edit2, Trash2, Check, X } from 'lucide-react';

interface DividedLedgerListProps {
  transactions: Transaction[];
  onUpdate: (id: string, updated: Omit<Transaction, 'id' | 'userId'>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export default function DividedLedgerList({ transactions, onUpdate, onDelete }: DividedLedgerListProps) {
  const { formatDate, formatCurrency, t, config, parseDate, maskDate } = useLocalization();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editCat, setEditCat] = useState('');
  const [editAmt, setEditAmt] = useState('');
  const [editDate, setEditDate] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const incomes = React.useMemo(() => transactions.filter(t => t.type === 'INCOME'), [transactions]);
  const expenses = React.useMemo(() => transactions.filter(t => t.type === 'EXPENSE'), [transactions]);

  const startEdit = (tx: Transaction) => {
    setEditingId(tx.id);
    setEditCat(tx.category);
    setEditAmt(tx.amount.toString());
    setEditDate(formatDate(tx.date));
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEditDate(maskDate(e.target.value));
  };

  const handleSave = async (tx: Transaction) => {
    const numAmt = parseFloat(editAmt);
    if (!editCat.trim() || isNaN(numAmt) || numAmt <= 0) return;
    
    let parsed: Date | null = null;
    if (editDate.trim()) {
      parsed = parseDate(editDate);
      if (!parsed) return;
    } else {
      parsed = new Date();
    }

    await onUpdate(tx.id, {
      category: editCat.trim(),
      amount: numAmt,
      type: tx.type,
      date: parsed.toISOString()
    });
    setEditingId(null);
  };

  const renderTable = (list: Transaction[], type: 'INCOME' | 'EXPENSE') => {
    const isInc = type === 'INCOME';
    return (
      <div className="glass-panel p-4 rounded-xl flex-1 flex flex-col min-h-[300px]">
        <h4 className={`text-sm font-bold font-mono border-b border-white/5 pb-2 uppercase tracking-wider ${isInc ? 'text-emerald-400' : 'text-[var(--accent-red)]'}`}>
          {isInc ? t('inc') : t('exp')}
        </h4>
        <div className="overflow-x-auto mt-2">
          <table className="w-full text-left text-sm text-zinc-300">
            <thead>
              <tr className="border-b border-white/5 text-zinc-500 font-mono text-[11px] uppercase">
                <th className="py-2.5 px-1">{t('cat')}</th>
                <th className="py-2.5 px-1">{t('amt')}</th>
                <th className="py-2.5 px-1">{t('date')}</th>
                <th className="py-2.5 px-1 text-right">{t('action')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {list.map(tx => (
                <tr key={tx.id} className="hover:bg-white/5 transition-colors">
                  {editingId === tx.id ? (
                    <>
                      <td className="py-2 px-1"><input value={editCat} onChange={(e) => setEditCat(e.target.value)} className="bg-zinc-900 border border-white/10 rounded px-1.5 py-0.5 text-xs w-20 outline-none" /></td>
                      <td className="py-2 px-1"><input type="number" value={editAmt} onChange={(e) => setEditAmt(e.target.value)} className="bg-zinc-900 border border-white/10 rounded px-1.5 py-0.5 text-xs w-14 outline-none font-mono" /></td>
                      <td className="py-2 px-1"><input type="text" value={editDate} onChange={handleDateChange} placeholder={config.dateFormat} className="bg-zinc-900 border border-white/10 rounded px-1.5 py-0.5 text-xs w-24 outline-none font-mono" /></td>
                      <td className="py-2 px-1 text-right flex justify-end gap-1 mt-0.5">
                        <button onClick={() => handleSave(tx)} className="p-1 text-emerald-400"><Check className="h-4 w-4" /></button>
                        <button onClick={() => setEditingId(null)} className="p-1 text-zinc-400"><X className="h-4 w-4" /></button>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="py-3 px-1 font-semibold text-[var(--accent-gold)] truncate max-w-[110px] text-sm">{tx.category}</td>
                      <td className={`py-3 px-1 font-mono font-bold text-sm ${isInc ? 'text-emerald-400' : 'text-[var(--accent-red)]'}`}>{formatCurrency(tx.amount)}</td>
                      <td className="py-3 px-1 text-zinc-400 text-xs">{formatDate(tx.date)}</td>
                      <td className="py-3 px-1 text-right flex justify-end gap-0.5">
                        <button onClick={() => startEdit(tx)} className="p-1 text-zinc-400 hover:text-[var(--accent-gold)]" disabled={confirmDeleteId === tx.id}><Edit2 className="h-3.5 w-3.5" /></button>
                        {confirmDeleteId === tx.id ? (
                          <div className="flex items-center gap-1">
                            <button onClick={() => { onDelete(tx.id); setConfirmDeleteId(null); }} className="p-1 text-emerald-400 hover:text-emerald-300" title={t('confirm')}><Check className="h-3.5 w-3.5" /></button>
                            <button onClick={() => setConfirmDeleteId(null)} className="p-1 text-zinc-400 hover:text-white" title={t('cancel')}><X className="h-3.5 w-3.5" /></button>
                          </div>
                        ) : (
                          <button onClick={() => setConfirmDeleteId(tx.id)} className="p-1 text-zinc-400 hover:text-[var(--accent-red)]" title={t('delete')}><Trash2 className="h-3.5 w-3.5" /></button>
                        )}
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          {list.length === 0 && <div className="text-center py-8 text-xs text-zinc-500">{t('noRecords')}</div>}
        </div>
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
      {renderTable(incomes, 'INCOME')}
      {renderTable(expenses, 'EXPENSE')}
    </div>
  );
}
