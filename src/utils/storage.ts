import { Business, Transaction, TransactionEdit } from '../types';

const BUSINESSES_KEY = 'cashbook_businesses';
const TRANSACTIONS_KEY = 'cashbook_transactions';

export const getBusinesses = (): Business[] => {
  const stored = localStorage.getItem(BUSINESSES_KEY);
  return stored ? JSON.parse(stored).map((b: any) => ({
    ...b,
    createdAt: new Date(b.createdAt),
    updatedAt: new Date(b.updatedAt)
  })) : [];
};

export const saveBusinesses = (businesses: Business[]): void => {
  localStorage.setItem(BUSINESSES_KEY, JSON.stringify(businesses));
};

export const getTransactions = (): Transaction[] => {
  const stored = localStorage.getItem(TRANSACTIONS_KEY);
  return stored ? JSON.parse(stored).map((t: any) => ({
    ...t,
    date: new Date(t.date),
    editHistory: t.editHistory ? t.editHistory.map((e: any) => ({
      ...e,
      editedAt: new Date(e.editedAt)
    })) : undefined
  })) : [];
};

export const saveTransactions = (transactions: Transaction[]): void => {
  localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions));
};

export const updateTransactionWithHistory = (
  transactions: Transaction[],
  updatedTransaction: Transaction,
  previousData: Partial<Transaction>,
  editReason?: string
): Transaction[] => {
  const editHistory: TransactionEdit = {
    id: generateId(),
    editedAt: new Date(),
    editedBy: 'User', // In a real app, this would be the current user
    previousData,
    newData: {
      amount: updatedTransaction.amount,
      description: updatedTransaction.description,
      contact: updatedTransaction.contact,
      remark: updatedTransaction.remark,
      category: updatedTransaction.category,
      paymentMode: updatedTransaction.paymentMode
    },
    reason: editReason
  };

  const transactionWithHistory = {
    ...updatedTransaction,
    editHistory: [...(updatedTransaction.editHistory || []), editHistory]
  };

  return transactions.map(t => 
    t.id === updatedTransaction.id ? transactionWithHistory : t
  );
};
export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};