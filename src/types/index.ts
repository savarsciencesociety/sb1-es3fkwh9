export interface Business {
  id: string;
  name: string;
  balance: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Transaction {
  id: string;
  businessId: string;
  type: 'cash-in' | 'cash-out';
  amount: number;
  description?: string;
  contact?: string;
  remark?: string;
  category?: string;
  paymentMode?: string;
  date: Date;
  balanceAfter: number;
  editHistory?: TransactionEdit[];
}

export interface TransactionEdit {
  id: string;
  editedAt: Date;
  editedBy: string;
  previousData: Partial<Transaction>;
  newData: Partial<Transaction>;
  reason?: string;
}