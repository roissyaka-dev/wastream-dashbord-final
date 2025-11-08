export interface User {
    id: number | string;
    name: string;
    email: string;
    role: 'admin' | 'user';
    country: string;
    status: 'active' | 'inactive';
    lastLogin: string;
    balance: number;
    paymentMethod?: string;
    profilePicture?: string;
}

export interface ContentSubmission {
    id: string;
    userId: number | string;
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
    userId: number | string; // Allow string to accommodate Firestore IDs
    message: string;
    read: boolean;
    timestamp: string;
    type: 'payment' | 'submission' | 'alert';
}

export interface Transaction {
    id: string;
    date: string;
    description: string;
    amount: number;
    status: 'completed' | 'pending' | 'failed';
}

export interface ContentSale {
    id: string;
    contentId: string;
    title: string;
    category: string;
    sales: number;
    revenue: number;
    price: number;
}
