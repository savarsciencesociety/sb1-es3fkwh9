import React, { useState } from 'react';
import { X, Edit, History, Save } from 'lucide-react';
import { Transaction, TransactionEdit } from '../types';

interface EditTransactionModalProps {
  isOpen: boolean;
  transaction: Transaction | null;
  onClose: () => void;
  onSave: (updatedTransaction: Transaction, reason?: string) => void;
}

export const EditTransactionModal: React.FC<EditTransactionModalProps> = ({
  isOpen,
  transaction,
  onClose,
  onSave
}) => {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [contact, setContact] = useState('');
  const [remark, setRemark] = useState('');
  const [category, setCategory] = useState('');
  const [paymentMode, setPaymentMode] = useState('Cash');
  const [editReason, setEditReason] = useState('');
  const [showHistory, setShowHistory] = useState(false);

  React.useEffect(() => {
    if (transaction) {
      setAmount(transaction.amount.toString());
      setDescription(transaction.description || '');
      setContact(transaction.contact || '');
      setRemark(transaction.remark || '');
      setCategory(transaction.category || '');
      setPaymentMode(transaction.paymentMode || 'Cash');
      setEditReason('');
    }
  }, [transaction]);

  const handleSave = () => {
    if (!transaction || !amount) return;

    const updatedTransaction: Transaction = {
      ...transaction,
      amount: parseFloat(amount),
      description: description.trim() || undefined,
      contact: contact.trim() || undefined,
      remark: remark.trim() || undefined,
      category: category.trim() || undefined,
      paymentMode: paymentMode || undefined,
    };

    onSave(updatedTransaction, editReason.trim() || undefined);
    onClose();
  };

  if (!isOpen || !transaction) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 transform transition-all my-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Edit className="h-5 w-5 text-blue-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-800">লেনদেন সম্পাদনা</h2>
          </div>
          <div className="flex items-center space-x-2">
            {transaction.editHistory && transaction.editHistory.length > 0 && (
              <button
                onClick={() => setShowHistory(!showHistory)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title="Edit History"
              >
                <History className="h-5 w-5 text-gray-500" />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="h-5 w-5 text-gray-500" />
            </button>
          </div>
        </div>

        {showHistory && transaction.editHistory && transaction.editHistory.length > 0 && (
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold text-gray-800 mb-3">সম্পাদনার ইতিহাস</h3>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {transaction.editHistory.map((edit, index) => (
                <div key={edit.id} className="text-sm">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">
                      {edit.editedAt.toLocaleDateString()} - {edit.editedAt.toLocaleTimeString()}
                    </span>
                    <span className="text-blue-600 text-xs">#{index + 1}</span>
                  </div>
                  {edit.reason && (
                    <p className="text-gray-500 text-xs mt-1">কারণ: {edit.reason}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              পরিমাণ (টাকা) *
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-lg font-medium"
              placeholder="০"
              min="0"
              step="0.01"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              যোগাযোগ (গ্রাহক/সরবরাহকারী)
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
            <label className="block text-sm font-medium text-gray-700 mb-2">
              ক্যাটেগরি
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
            <label className="block text-sm font-medium text-gray-700 mb-2">
              মন্তব্য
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
            <label className="block text-sm font-medium text-gray-700 mb-3">
              পেমেন্ট মোড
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

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              সম্পাদনার কারণ
            </label>
            <input
              type="text"
              value={editReason}
              onChange={(e) => setEditReason(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="কেন এই লেনদেন সম্পাদনা করা হচ্ছে?"
            />
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              onClick={onClose}
              className="flex-1 py-3 px-4 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors"
            >
              বাতিল
            </button>
            <button
              onClick={handleSave}
              className="flex-1 py-3 px-4 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
            >
              <Save className="h-4 w-4" />
              <span>সংরক্ষণ করুন</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};