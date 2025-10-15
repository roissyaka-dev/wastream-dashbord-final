import { Notification } from '../types';

export const initialNotifications: Notification[] = [
    {
        id: 'notif-001',
        userId: 1, // Admin
        message: `Charlie Petit a mis à jour ses informations de paiement.`,
        read: false,
        timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(), // 5 minutes ago
        type: 'payment',
    },
    {
        id: 'notif-002',
        userId: 3, // Charlie Petit
        message: `Votre soumission "Introduction à la 3D" a été refusée.`,
        read: true,
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
        type: 'status_change',
    },
    {
        id: 'notif-003',
        userId: 2, // Alice Martin
        message: `Votre soumission "Cours de Cuisine : Les Pâtes" a été validée.`,
        read: true,
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
        type: 'status_change',
    }
];