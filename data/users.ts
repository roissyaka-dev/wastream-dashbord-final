import { User } from '../types';

const generateSalesHistory = (days: number, maxSales: number) => {
    const history = [];
    for (let i = days - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        history.push({
            date: date.toISOString().split('T')[0],
            sales: Math.floor(Math.random() * maxSales)
        });
    }
    return history;
}

export const initialUsers: User[] = [
  { 
    id: 1, 
    name: `Admin Wastream`, 
    email: `admin@wastream.tv`, 
    password: `admin123`,
    role: 'admin', 
    country: `France`,
    status: 'active', 
    lastLogin: `2023-10-26 10:00 AM`,
    balance: 0,
    contentSales: [],
    transactions: [],
    salesHistory: []
  },
  { 
    id: 2, 
    name: `Alice Martin`, 
    email: `user@wastream.tv`, 
    password: `password123`,
    role: 'user', 
    country: `Canada`,
    status: 'active', 
    lastLogin: `2023-10-25 08:30 PM`,
    balance: 1250.75,
    paymentMethod: `PayPal (alice.martin@email.com)`,
    contentSales: [
        { id: 'CS001', title: `Cours de Cuisine : Les Pâtes`, category: `Cuisine`, sales: 50, price: 10.00, revenue: 500, contentId: 'SUB001' },
        { id: 'CS002', title: `Masterclass de Photographie`, category: `Photographie`, sales: 30, price: 25.03, revenue: 750.75, contentId: 'SUB002' },
    ],
    transactions: [
        { id: 'TXN723984', date: `2023-10-26`, description: `Paiement mensuel`, amount: 520.50, status: 'completed' },
        { id: 'TXN723983', date: `2023-09-26`, description: `Paiement mensuel`, amount: 495.00, status: 'completed' },
    ],
    salesHistory: generateSalesHistory(30, 8)
  },
  { 
    id: 3, 
    name: `Charlie Petit`, 
    email: `charlie@example.com`, 
    password: `password123`,
    role: 'user', 
    country: `Sénégal`,
    status: 'suspended', 
    lastLogin: `2023-09-15 11:00 AM`,
    balance: 320.00,
    paymentMethod: `IBAN: FR76 XXXX XXXX XXXX XXXX XXXX XXX`,
    contentSales: [
        { id: 'CS003', title: `Introduction à la 3D`, category: `Design`, sales: 15, price: 21.33, revenue: 320.00, contentId: 'SUB003' },
    ],
    transactions: [
        { id: 'TXN621981', date: `2023-08-26`, description: `Paiement mensuel`, amount: 480.75, status: 'pending' },
        { id: 'TXN621980', date: `2023-07-26`, description: `Paiement mensuel`, amount: 530.00, status: 'failed' },
    ],
    salesHistory: generateSalesHistory(30, 4)
  },
  {
    id: 4,
    name: 'Roissy Aka',
    email: 'roissyaka@gmail.com',
    password: 'xxxtentaction1998HAN',
    role: 'admin',
    country: 'France',
    status: 'active',
    lastLogin: '2024-07-29 12:00 PM',
    balance: 0,
    contentSales: [],
    transactions: [],
    salesHistory: []
  },
  {
    id: 5,
    name: 'Gbeke Market CI',
    email: 'gbekemarketci225@gmail.com',
    password: 'password123',
    role: 'user',
    country: 'Cote d\'Ivoire',
    status: 'active',
    lastLogin: '2024-08-15 10:00 AM',
    balance: 0,
    contentSales: [],
    transactions: [],
    salesHistory: []
  }
];