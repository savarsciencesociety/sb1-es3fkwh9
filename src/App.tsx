import React, { useState, useEffect } from 'react';
import { Plus, Minus, Building } from 'lucide-react';
import { Business, Transaction } from './types';
import { BusinessCard } from './components/BusinessCard';
import { TransactionForm } from './components/TransactionForm';
import { TransactionHistory } from './components/TransactionHistory';
import { BusinessForm } from './components/BusinessForm';
import { Summary } from './components/Summary';
import { ReportModal } from './components/ReportModal';
import { EditTransactionModal } from './components/EditTransactionModal';
import { 
  getBusinesses, 
  saveBusinesses, 
  getTransactions, 
  saveTransactions, 
  generateId,
  updateTransactionWithHistory
} from './utils/storage';

function App() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedBusiness, setSelectedBusiness] = useState<Business | null>(null);
  const [isTransactionFormOpen, setIsTransactionFormOpen] = useState(false);
  const [transactionType, setTransactionType] = useState<'cash-in' | 'cash-out'>('cash-in');
  const [isBusinessFormOpen, setIsBusinessFormOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  useEffect(() => {
    const loadedBusinesses = getBusinesses();
    const loadedTransactions = getTransactions();
    
    setBusinesses(loadedBusinesses);
    setTransactions(loadedTransactions);
    
    if (loadedBusinesses.length > 0) {
      setSelectedBusiness(loadedBusinesses[0]);
    }
  }, []);

  const addBusiness = (name: string) => {
    const newBusiness: Business = {
      id: generateId(),
      name,
      balance: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    const updatedBusinesses = [...businesses, newBusiness];
    setBusinesses(updatedBusinesses);
    saveBusinesses(updatedBusinesses);
    setSelectedBusiness(newBusiness);
  };

  const addTransaction = (amount: number, data?: {
    description?: string;
    contact?: string;
    remark?: string;
    category?: string;
    paymentMode?: string;
  }) => {
    if (!selectedBusiness) return;
    
    const isIncome = transactionType === 'cash-in';
    const transactionAmount = isIncome ? amount : -amount;
    const newBalance = selectedBusiness.balance + transactionAmount;
    
    const newTransaction: Transaction = {
      id: generateId(),
      businessId: selectedBusiness.id,
      type: transactionType,
      amount,
      description: data?.description,
      contact: data?.contact,
      remark: data?.remark,
      category: data?.category,
      paymentMode: data?.paymentMode,
      date: new Date(),
      balanceAfter: newBalance
    };
    
    const updatedTransactions = [newTransaction, ...transactions];
    const updatedBusinesses = businesses.map(b => 
      b.id === selectedBusiness.id 
        ? { ...b, balance: newBalance, updatedAt: new Date() }
        : b
    );
    
    setTransactions(updatedTransactions);
    setBusinesses(updatedBusinesses);
    setSelectedBusiness({ ...selectedBusiness, balance: newBalance, updatedAt: new Date() });
    
    saveTransactions(updatedTransactions);
    saveBusinesses(updatedBusinesses);
  };

  const editTransaction = (updatedTransaction: Transaction, editReason?: string) => {
    if (!selectedBusiness) return;

    const originalTransaction = transactions.find(t => t.id === updatedTransaction.id);
    if (!originalTransaction) return;

    // Calculate balance difference
    const oldAmount = originalTransaction.type === 'cash-in' ? originalTransaction.amount : -originalTransaction.amount;
    const newAmount = updatedTransaction.type === 'cash-in' ? updatedTransaction.amount : -updatedTransaction.amount;
    const balanceDifference = newAmount - oldAmount;
    
    // Update balance
    const newBalance = selectedBusiness.balance + balanceDifference;
    updatedTransaction.balanceAfter = newBalance;

    // Store previous data for history
    const previousData = {
      amount: originalTransaction.amount,
      description: originalTransaction.description,
      contact: originalTransaction.contact,
      remark: originalTransaction.remark,
      category: originalTransaction.category,
      paymentMode: originalTransaction.paymentMode
    };

    // Update transactions with history
    const updatedTransactions = updateTransactionWithHistory(
      transactions,
      updatedTransaction,
      previousData,
      editReason
    );

    // Update business balance
    const updatedBusinesses = businesses.map(b => 
      b.id === selectedBusiness.id 
        ? { ...b, balance: newBalance, updatedAt: new Date() }
        : b
    );

    // Recalculate all subsequent transaction balances
    const sortedTransactions = updatedTransactions
      .filter(t => t.businessId === selectedBusiness.id)
      .sort((a, b) => a.date.getTime() - b.date.getTime());
    
    let runningBalance = 0;
    const recalculatedTransactions = updatedTransactions.map(t => {
      if (t.businessId !== selectedBusiness.id) return t;
      
      const transactionInOrder = sortedTransactions.find(st => st.id === t.id);
      if (transactionInOrder) {
        const amount = t.type === 'cash-in' ? t.amount : -t.amount;
        runningBalance += amount;
        return { ...t, balanceAfter: runningBalance };
      }
      return t;
    });

    setTransactions(recalculatedTransactions);
    setBusinesses(updatedBusinesses);
    setSelectedBusiness({ ...selectedBusiness, balance: newBalance, updatedAt: new Date() });
    
    saveTransactions(recalculatedTransactions);
    saveBusinesses(updatedBusinesses);
  };
  const openTransactionForm = (type: 'cash-in' | 'cash-out') => {
    setTransactionType(type);
    setIsTransactionFormOpen(true);
  };

  const handleEditTransaction = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setIsEditModalOpen(true);
  };
  const selectedBusinessTransactions = transactions.filter(
    t => selectedBusiness && t.businessId === selectedBusiness.id
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">Cash Pro</h1>
          <p className="text-gray-600 text-lg">আপনার ব্যবসার আর্থিক হিসাব রাখুন সহজেই</p>
        </div>

        {/* Business Selection */}
        {businesses.length === 0 ? (
          <div className="text-center py-16">
            <div className="p-6 bg-white rounded-lg inline-block mb-6 shadow-lg">
              <Building className="h-16 w-16 text-blue-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                প্রথমে একটি ব্যবসা যোগ করুন
              </h3>
              <p className="text-gray-500 mb-6">
                আপনার ব্যবসার হিসাব রাখতে প্রথমে একটি ব্যবসা যোগ করুন
              </p>
              <button
                onClick={() => setIsBusinessFormOpen(true)}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                নতুন ব্যবসা যোগ করুন
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Business Cards */}
            <div className="mb-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-semibold text-gray-800">আপনার ব্যবসা</h2>
                <button
                  onClick={() => setIsBusinessFormOpen(true)}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center space-x-2"
                >
                  <Plus className="h-4 w-4" />
                  <span>নতুন ব্যবসা</span>
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {businesses.map(business => (
                  <BusinessCard
                    key={business.id}
                    business={business}
                    onClick={() => setSelectedBusiness(business)}
                    isSelected={selectedBusiness?.id === business.id}
                  />
                ))}
              </div>
            </div>

            {/* Selected Business Details */}
            {selectedBusiness && (
              <>
                <div className="mb-8">
                  <h3 className="text-2xl font-semibold text-gray-800 mb-6">
                    {selectedBusiness.name} - হিসাব
                  </h3>
                  <Summary 
                    balance={selectedBusiness.balance} 
                    transactions={selectedBusinessTransactions}
                  />
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                  <button
                    onClick={() => openTransactionForm('cash-in')}
                    className="bg-green-600 text-white p-4 rounded-xl font-semibold text-lg hover:bg-green-700 transition-colors flex items-center justify-center space-x-3 shadow-lg"
                  >
                    <Plus className="h-6 w-6" />
                    <span>ক্যাশ ইন</span>
                  </button>
                  
                  <button
                    onClick={() => openTransactionForm('cash-out')}
                    className="bg-red-600 text-white p-4 rounded-xl font-semibold text-lg hover:bg-red-700 transition-colors flex items-center justify-center space-x-3 shadow-lg"
                  >
                    <Minus className="h-6 w-6" />
                    <span>ক্যাশ আউট</span>
                  </button>
                </div>

                {/* Transaction History */}
                <TransactionHistory 
                  transactions={selectedBusinessTransactions}
                  onEditTransaction={handleEditTransaction}
                  onViewReports={() => setIsReportModalOpen(true)}
                />
              </>
            )}
          </>
        )}

        {/* Forms */}
        <TransactionForm
          isOpen={isTransactionFormOpen}
          type={transactionType}
          onClose={() => setIsTransactionFormOpen(false)}
          onSubmit={addTransaction}
        />
        
        <BusinessForm
          isOpen={isBusinessFormOpen}
          onClose={() => setIsBusinessFormOpen(false)}
          onSubmit={addBusiness}
        />
        
        {selectedBusiness && (
          <ReportModal
            isOpen={isReportModalOpen}
            onClose={() => setIsReportModalOpen(false)}
            business={selectedBusiness}
            transactions={selectedBusinessTransactions}
          />
        )}
        
        <EditTransactionModal
          isOpen={isEditModalOpen}
          transaction={editingTransaction}
          onClose={() => {
            setIsEditModalOpen(false);
            setEditingTransaction(null);
          }}
          onSave={editTransaction}
        />
      </div>
    </div>
  );
}

export default App;