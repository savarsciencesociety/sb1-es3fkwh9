import React, { useState } from 'react';
import { X, FileText, Download, Calendar, Filter } from 'lucide-react';
import { Transaction, Business } from '../types';
import { generatePDFReport, generateExcelReport } from '../utils/reportGenerator';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  business: Business;
  transactions: Transaction[];
}

export const ReportModal: React.FC<ReportModalProps> = ({ 
  isOpen, 
  onClose, 
  business, 
  transactions 
}) => {
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [transactionType, setTransactionType] = useState<'all' | 'cash-in' | 'cash-out'>('all');
  const [category, setCategory] = useState('');

  const handleGeneratePDF = () => {
    const filteredTransactions = filterTransactions();
    generatePDFReport(business, filteredTransactions, { dateFrom, dateTo, transactionType, category });
  };

  const handleGenerateExcel = () => {
    const filteredTransactions = filterTransactions();
    generateExcelReport(business, filteredTransactions, { dateFrom, dateTo, transactionType, category });
  };

  const filterTransactions = () => {
    let filtered = [...transactions];

    if (dateFrom) {
      filtered = filtered.filter(t => t.date >= new Date(dateFrom));
    }
    if (dateTo) {
      filtered = filtered.filter(t => t.date <= new Date(dateTo + 'T23:59:59'));
    }
    if (transactionType !== 'all') {
      filtered = filtered.filter(t => t.type === transactionType);
    }
    if (category) {
      filtered = filtered.filter(t => t.category?.toLowerCase().includes(category.toLowerCase()));
    }

    return filtered;
  };

  const filteredTransactions = filterTransactions();
  const totalIn = filteredTransactions.filter(t => t.type === 'cash-in').reduce((sum, t) => sum + t.amount, 0);
  const totalOut = filteredTransactions.filter(t => t.type === 'cash-out').reduce((sum, t) => sum + t.amount, 0);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <FileText className="h-5 w-5 text-blue-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-800">রিপোর্ট তৈরি করুন</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        <div className="space-y-6">
          {/* Date Range */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center space-x-2">
                <Calendar className="h-4 w-4" />
                <span>শুরুর তারিখ</span>
              </label>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center space-x-2">
                <Calendar className="h-4 w-4" />
                <span>শেষের তারিখ</span>
              </label>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Transaction Type Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3 flex items-center space-x-2">
              <Filter className="h-4 w-4" />
              <span>লেনদেনের ধরন</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {[
                { value: 'all', label: 'সব' },
                { value: 'cash-in', label: 'ক্যাশ ইন' },
                { value: 'cash-out', label: 'ক্যাশ আউট' }
              ].map((type) => (
                <button
                  key={type.value}
                  onClick={() => setTransactionType(type.value as any)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    transactionType === type.value
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          {/* Category Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              ক্যাটেগরি ফিল্টার
            </label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="ক্যাটেগরি অনুসারে খুঁজুন..."
            />
          </div>

          {/* Preview Summary */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-semibold text-gray-800 mb-3">রিপোর্ট প্রিভিউ</h3>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-sm text-gray-500">মোট লেনদেন</p>
                <p className="text-lg font-semibold text-gray-800">{filteredTransactions.length}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">মোট ক্যাশ ইন</p>
                <p className="text-lg font-semibold text-green-600">
                  {new Intl.NumberFormat('bn-BD', {
                    style: 'currency',
                    currency: 'BDT',
                    minimumFractionDigits: 0,
                  }).format(totalIn)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">মোট ক্যাশ আউট</p>
                <p className="text-lg font-semibold text-red-600">
                  {new Intl.NumberFormat('bn-BD', {
                    style: 'currency',
                    currency: 'BDT',
                    minimumFractionDigits: 0,
                  }).format(totalOut)}
                </p>
              </div>
            </div>
          </div>

          {/* Export Buttons */}
          <div className="flex space-x-3 pt-4">
            <button
              onClick={handleGeneratePDF}
              className="flex-1 py-3 px-4 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors flex items-center justify-center space-x-2"
            >
              <Download className="h-4 w-4" />
              <span>PDF ডাউনলোড</span>
            </button>
            <button
              onClick={handleGenerateExcel}
              className="flex-1 py-3 px-4 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center justify-center space-x-2"
            >
              <Download className="h-4 w-4" />
              <span>Excel ডাউনলোড</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};