'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Transaction } from '../types';

function validateTransactions(data: any): Transaction[] {
  if (!Array.isArray(data)) return [];
  return data.filter(t => {
    return (
      t &&
      typeof t === 'object' &&
      typeof t.id === 'string' &&
      typeof t.date === 'string' &&
      typeof t.category === 'string' &&
      typeof t.amount === 'number' &&
      (t.type === 'INCOME' || t.type === 'EXPENSE')
    );
  }) as Transaction[];
}

export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [isCreating, setIsCreating] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const balance = useMemo(() => transactions.reduce((acc, t) => acc + (t.type === 'INCOME' ? t.amount : -t.amount), 0), [transactions]);
  const income = useMemo(() => transactions.reduce((acc, t) => acc + (t.type === 'INCOME' ? t.amount : 0), 0), [transactions]);
  const expense = useMemo(() => transactions.reduce((acc, t) => acc + (t.type === 'EXPENSE' ? t.amount : 0), 0), [transactions]);

  const fetchTransactions = useCallback(async (search = '', page = 1, limit = 100) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/transactions?search=${encodeURIComponent(search)}&page=${page}&limit=${limit}`);
      if (!res.ok) throw new Error('Failed to fetch transactions');
      const data = await res.json();
      const txList = data.transactions || [];
      setTransactions(txList);
      
      localStorage.setItem('fintech-tx-cache', JSON.stringify(txList));
    } catch (err) {
      const errorObj = err as Error;
      setError(errorObj.message || 'Error fetching transactions');
      const cached = localStorage.getItem('fintech-tx-cache');
      if (cached) {
        try {
          setTransactions(validateTransactions(JSON.parse(cached)));
        } catch (_) {}
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const createTransaction = async (tx: Omit<Transaction, 'id' | 'userId'>) => {
    setIsCreating(true);
    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(tx),
      });
      if (!res.ok) throw new Error('Failed to create transaction');
      await fetchTransactions();
    } catch (err) {
      const errorObj = err as Error;
      setError(errorObj.message || 'Error creating transaction');
      throw err;
    } finally {
      setIsCreating(false);
    }
  };

  const updateTransaction = async (id: string, updated: Omit<Transaction, 'id' | 'userId'>) => {
    setIsUpdating(true);
    try {
      const res = await fetch(`/api/transactions/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      });
      if (!res.ok) throw new Error('Failed to update transaction');
      await fetchTransactions();
    } catch (err) {
      const errorObj = err as Error;
      setError(errorObj.message || 'Error updating transaction');
      throw err;
    } finally {
      setIsUpdating(false);
    }
  };

  const deleteTransaction = async (id: string) => {
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/transactions/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete transaction');
      await fetchTransactions();
    } catch (err) {
      const errorObj = err as Error;
      setError(errorObj.message || 'Error deleting transaction');
      throw err;
    } finally {
      setIsDeleting(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
    const handleMutation = () => {
      fetchTransactions();
    };
    window.addEventListener('fintech-tx-mutated', handleMutation);
    return () => {
      window.removeEventListener('fintech-tx-mutated', handleMutation);
    };
  }, [fetchTransactions]);

  return {
    transactions,
    loading,
    error,
    balance,
    income,
    expense,
    isCreating,
    isUpdating,
    isDeleting,
    fetchTransactions,
    createTransaction,
    updateTransaction,
    deleteTransaction,
  };
}
