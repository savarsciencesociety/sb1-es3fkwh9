import React from 'react';
import { Business } from '../types';
import { Building2, TrendingUp, TrendingDown } from 'lucide-react';

interface BusinessCardProps {
  business: Business;
  onClick: () => void;
  isSelected: boolean;
}

export const BusinessCard: React.FC<BusinessCardProps> = ({ business, onClick, isSelected }) => {
  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('bn-BD', {
      style: 'currency',
      currency: 'BDT',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const isPositive = business.balance >= 0;

  return (
    <div
      onClick={onClick}
      className={`p-6 bg-white rounded-xl shadow-lg cursor-pointer transition-all duration-300 hover:shadow-xl hover:scale-105 border-2 ${
        isSelected ? 'border-blue-500 ring-2 ring-blue-200' : 'border-gray-100'
      }`}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Building2 className="h-5 w-5 text-blue-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-800">{business.name}</h3>
        </div>
        {isPositive ? (
          <TrendingUp className="h-5 w-5 text-green-500" />
        ) : (
          <TrendingDown className="h-5 w-5 text-red-500" />
        )}
      </div>
      
      <div className="space-y-2">
        <p className="text-sm text-gray-500">বর্তমান ব্যালেন্স</p>
        <p className={`text-2xl font-bold ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
          {formatAmount(business.balance)}
        </p>
        <p className="text-xs text-gray-400">
          সর্বশেষ আপডেট: {business.updatedAt.toLocaleDateString('bn-BD')}
        </p>
      </div>
    </div>
  );
};