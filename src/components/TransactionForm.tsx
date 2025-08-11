import React, { useState } from 'react';
import { X, Plus, Minus, DollarSign, User, MessageSquare, Tag, CreditCard } from 'lucide-react';

interface TransactionFormProps {
  isOpen: boolean;
  type: 'cash-in' | 'cash-out';
  onClose: () => void;
  onSubmit: (amount: number, data?: {
    description?: string;
    contact?: string;
    remark?: string;
    category?: string;
    paymentMode?: string;
  }) => void;
}

export const TransactionForm: React.FC<TransactionFormProps> = ({ isOpen, type, onClose, onSubmit }) => {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [contact, setContact] = useState('');
  const [remark, setRemark] = useState('');
  const [category, setCategory] = useState('');
  const [paymentMode, setPaymentMode] = useState('Cash');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (numAmount > 0) {
      onSubmit(numAmount, {
        description: description.trim() || undefined,
        contact: contact.trim() || undefined,
        remark: remark.trim() || undefined,
        category: category.trim() || undefined,
        paymentMode: paymentMode || undefined,
      });
      setAmount('');
      setDescription('');
      setContact('');
      setRemark('');
      setCategory('');
      setPaymentMode('Cash');
      onClose();
    }
  };

  if (!isOpen) return null;

  const isCashIn = type === 'cash-in';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 transform transition-all my-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-lg ${isCashIn ? 'bg-green-100' : 'bg-red-100'}`}>
              {isCashIn ? (
                <Plus className={`h-5 w-5 ${isCashIn ? 'text-green-600' : 'text-red-600'}`} />
              ) : (
                <Minus className={`h-5 w-5 ${isCashIn ? 'text-green-600' : 'text-red-600'}`} />
              )}
            </div>
            <h2 className="text-xl font-semibold text-gray-800">
              {isCashIn ? 'ক্যাশ ইন' : 'ক্যাশ আউট'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              পরিমাণ (টাকা) *
            </label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-lg font-medium"
                placeholder="০"
                min="0"
                step="0.01"
                required
                autoFocus
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center space-x-2">
              <User className="h-4 w-4" />
              <span>যোগাযোগ (গ্রাহক/সরবরাহকারী)</span>
            </label>
            <input
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="গ্রাহক বা সরবরাহকারীর নাম"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              বিবরণ
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
              placeholder="যেমন: পণ্য বিক্রয়, অফিস ভাড়া, ইত্যাদি..."
              rows={2}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center space-x-2">
              <Tag className="h-4 w-4" />
              <span>ক্যাটেগরি</span>
            </label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="যেমন: বিক্রয়, ক্রয়, ভাড়া, বেতন"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center space-x-2">
              <MessageSquare className="h-4 w-4" />
              <span>মন্তব্য</span>
            </label>
            <input
              type="text"
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="অতিরিক্ত মন্তব্য"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3 flex items-center space-x-2">
              <CreditCard className="h-4 w-4" />
              <span>পেমেন্ট মোড</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {['Cash', 'Online', 'Bank', 'Card'].map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setPaymentMode(mode)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    paymentMode === mode
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {mode === 'Cash' ? 'নগদ' : 
                   mode === 'Online' ? 'অনলাইন' :
                   mode === 'Bank' ? 'ব্যাংক' : 'কার্ড'}
                </button>
              ))}
            </div>
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-4 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors"
            >
              বাতিল
            </button>
            <button
              type="submit"
              className={`flex-1 py-3 px-4 rounded-lg text-white font-medium transition-colors ${
                isCashIn 
                  ? 'bg-green-600 hover:bg-green-700' 
                  : 'bg-red-600 hover:bg-red-700'
              }`}
            >
              সংরক্ষণ করুন
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};