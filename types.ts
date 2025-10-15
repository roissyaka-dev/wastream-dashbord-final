// Fix: Provide content for the types file.
export interface ContentSale {
  id: string;
  title: string;
  category: string;
  sales: number;
  price: number;

  revenue: number;
}

export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  status: 'completed' | 'pending' | 'failed';
}

export interface SalesDataPoint {
    date: string; // YYYY-MM-DD
    sales: number;
}

export interface ContentSubmission {
  id: string;
  userId: number;
  title: string;
  category: string;
  synopsis: string;
  contentLink: string;
  trailerLink?: string;
  techSheetName: string;
  coverArtName: string;
  creationDate: string;
  hasRights: boolean;
  submissionDate: string;
  status: 'pending' | 'approved' | 'rejected';
  salesLink?: string;
  rejectionReason?: string;
}

export interface Notification {
  id: string;
  // user 1 is admin
  userId: number;
  message: string;
  read: boolean;
  timestamp: string;
  type: 'submission' | 'payment' | 'status_change';
}


export interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'user';
  country: string;
  status: 'active' | 'suspended';
  lastLogin: string;
  balance: number;
  contentSales: ContentSale[];
  transactions: Transaction[];
  salesHistory: SalesDataPoint[];
  paymentMethod?: string;
}

export interface LoggedInUser {
  id: number;
  email: string;
  role: 'admin' | 'user';
}