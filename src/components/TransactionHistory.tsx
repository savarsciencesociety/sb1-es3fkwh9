import React from 'react';
import { Transaction } from '../types';
import { Plus, Minus, Calendar, FileText, Edit, BarChart3 } from 'lucide-react';

interface TransactionHistoryProps {
  transactions: Transaction[];
  onEditTransaction: (transaction: Transaction) => void;
  onViewReports: () => void;
}

export const TransactionHistory: React.FC<TransactionHistoryProps> = ({ 
  transactions, 
  onEditTransaction, 
  onViewReports 
}) => {
  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('bn-BD', {
      style: 'currency',
      currency: 'BDT',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (date: Date) => {
    return {
      date: date.toLocaleDateString('bn-BD'),
      time: date.toLocaleTimeString('bn-BD', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
      })
    };
  };

  if (transactions.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-8 text-center">
        <div className="p-4 bg-gray-100 rounded-lg inline-block mb-4">
          <FileText className="h-8 w-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-800 mb-2">কোন লেনদেন নেই</h3>
        <p className="text-gray-500">এখনও কোন ক্যাশ ইন বা ক্যাশ আউট করা হয়নি।</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
      <div className="p-6 border-b border-gray-100 flex justify-between items-center">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">লেনদেনের ইতিহাস</h2>
          <p className="text-gray-500 mt-1">মোট {transactions.length} টি লেনদেন</p>
        </div>
        <button
          onClick={onViewReports}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center space-x-2"
        >
          <BarChart3 className="h-4 w-4" />
          <span>রিপোর্ট</span>
        </button>
      </div>
      
      <div className="max-h-96 overflow-y-auto">
        {transactions.map((transaction, index) => {
          const { date, time } = formatDate(transaction.date);
          const isCashIn = transaction.type === 'cash-in';
          
          return (
            <div 
              key={transaction.id} 
              className={`p-4 border-b border-gray-50 hover:bg-gray-25 transition-colors ${
                index === 0 ? 'bg-blue-25' : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className={`p-2 rounded-lg ${isCashIn ? 'bg-green-100' : 'bg-red-100'}`}>
                    {isCashIn ? (
                      <Plus className="h-4 w-4 text-green-600" />
                    ) : (
                      <Minus className="h-4 w-4 text-red-600" />
                    )}
                  </div>
                  
                  <div>
                    <div className="flex items-center space-x-2 mb-1">
                      <span className={`text-lg font-semibold ${
                        isCashIn ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {isCashIn ? '+' : '-'}{formatAmount(transaction.amount)}
                      </span>
                      {index === 0 && (
                        <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                          সর্বশেষ
                        </span>
                      )}
                    </div>
                    
                    {transaction.description && (
                      <p className="text-sm text-gray-600 mb-1">{transaction.description}</p>
                    )}
                    
                    {(transaction.contact || transaction.category || transaction.paymentMode) && (
                      <div className="flex flex-wrap gap-2 mb-1">
                        {transaction.contact && (
                          <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                            👤 {transaction.contact}
                          </span>
                        )}
                        {transaction.category && (
                          <span className="bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded-full">
                            🏷️ {transaction.category}
                          </span>
                        )}
                        {transaction.paymentMode && (
                          <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                            💳 {transaction.paymentMode === 'Cash' ? 'নগদ' : 
                                transaction.paymentMode === 'Online' ? 'অনলাইন' :
                                transaction.paymentMode === 'Bank' ? 'ব্যাংক' : 'কার্ড'}
                          </span>
                        )}
                      </div>
                    )}
                    
                    {transaction.remark && (
                      <p className="text-xs text-gray-500 mb-1">💬 {transaction.remark}</p>
                    )}
                    
                    <div className="flex items-center space-x-3 text-xs text-gray-500">
                      <div className="flex items-center space-x-1">
                        <Calendar className="h-3 w-3" />
                        <span>{date} - {time}</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <div className="text-right">
                    <p className="text-sm text-gray-500">ব্যালেন্স</p>
                    <p className={`text-lg font-semibold ${
                      transaction.balanceAfter >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {formatAmount(transaction.balanceAfter)}
                    </p>
                    {transaction.editHistory && transaction.editHistory.length > 0 && (
                      <p className="text-xs text-blue-500">সম্পাদিত</p>
                    )}
                  </div>
                  <button
                    onClick={() => onEditTransaction(transaction)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    title="Edit Transaction"
                  >
                    <Edit className="h-4 w-4 text-gray-500" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};