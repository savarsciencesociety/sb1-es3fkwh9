import React from 'react';
import { TrendingUp, TrendingDown, Wallet } from 'lucide-react';
import { Transaction } from '../types';

interface SummaryProps {
  balance: number;
  transactions: Transaction[];
}

export const Summary: React.FC<SummaryProps> = ({ balance, transactions }) => {
  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('bn-BD', {
      style: 'currency',
      currency: 'BDT',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const totalIn = transactions
    .filter(t => t.type === 'cash-in')
    .reduce((sum, t) => sum + t.amount, 0);
  
  const totalOut = transactions
    .filter(t => t.type === 'cash-out')
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-blue-500">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500 mb-1">বর্তমান ব্যালেন্স</p>
            <p className={`text-3xl font-bold ${balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {formatAmount(balance)}
            </p>
          </div>
          <div className="p-3 bg-blue-100 rounded-lg">
            <Wallet className="h-8 w-8 text-blue-600" />
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-green-500">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500 mb-1">মোট ক্যাশ ইন</p>
            <p className="text-3xl font-bold text-green-600">{formatAmount(totalIn)}</p>
          </div>
          <div className="p-3 bg-green-100 rounded-lg">
            <TrendingUp className="h-8 w-8 text-green-600" />
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-red-500">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500 mb-1">মোট ক্যাশ আউট</p>
            <p className="text-3xl font-bold text-red-600">{formatAmount(totalOut)}</p>
          </div>
          <div className="p-3 bg-red-100 rounded-lg">
            <TrendingDown className="h-8 w-8 text-red-600" />
          </div>
        </div>
      </div>
    </div>
  );
};