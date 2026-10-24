import { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';

export function useTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchTransactions = useCallback(async (filters = {}) => {
    setLoading(true);
    try {
      const params = {};
      if (filters.type) params.type = filters.type;
      if (filters.startDate) params.start_date = filters.startDate;
      if (filters.endDate) params.end_date = filters.endDate;

      const { data } = await api.get('/transactions', { params });
      setTransactions(data.transactions);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const addTransaction = useCallback(async (txn) => {
    try {
      const { data } = await api.post('/transactions', txn);
      setTransactions((prev) => [data.transaction, ...prev]);
      toast.success('Transaction added!');
      return true;
    } catch (err) {
      toast.error(err.message);
      return false;
    }
  }, []);

  const editTransaction = useCallback(async (id, txn) => {
    try {
      const { data } = await api.put(`/transactions/${id}`, txn);
      setTransactions((prev) =>
        prev.map((t) => (t.id === id ? data.transaction : t))
      );
      toast.success('Transaction updated!');
      return true;
    } catch (err) {
      toast.error(err.message);
      return false;
    }
  }, []);

  const deleteTransaction = useCallback(async (id) => {
    try {
      await api.delete(`/transactions/${id}`);
      setTransactions((prev) => prev.filter((t) => t.id !== id));
      toast.success('Transaction deleted');
    } catch (err) {
      toast.error(err.message);
    }
  }, []);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  return { transactions, loading, fetchTransactions, addTransaction, editTransaction, deleteTransaction };
}
