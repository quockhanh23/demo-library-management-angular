export type TransactionStatus = 'PROGRESS' | 'COMPLETED' | 'CANCELED';

export interface Transaction {
  id?: number;
  memberId?: number;
  bookId?: number;
  transactionDate?: string;
  returnDate?: string;
  createdAt?: string;
  updatedAt?: string;
  status?: TransactionStatus;
}
