import React, { useState, useMemo, useEffect, useRef } from 'react';
import { User, ContentSubmission, Notification } from '../types';
import { LogoutIcon, CreditCardIcon, HistoryIcon, UploadIcon, UsersIcon, WastreamIcon, DownloadIcon, BellIcon } from './icons/Icons';
import DashboardView from './views/DashboardView';
import SubmitContentView from './views/SubmitContentView';
import TransactionHistoryView from './views/TransactionHistoryView';
import PaymentSettingsView from './views/PaymentSettingsView';
import UserManagementView from './views/UserManagementView';
import SubmissionsAdminView from './views/SubmissionsAdminView';
import AddSaleView from './views/AddSaleView';
import { db } from '../firebaseConfig';
import { collection, onSnapshot, query, where, doc, updateDoc } from 'firebase/firestore';

interface DashboardProps {
  user: User;
  onLogout: () => void;
}

type View = 'dashboard' | 'submit' | 'history' | 'payment' | 'users' | 'submissions' | 'add-sale';

const NotificationBell: React.FC<{
    notifications: Notification[];
    onMarkAsRead: () => void;
}> = ({ notifications, onMarkAsRead }) => {
    const [isOpen, setIsOpen] = useState(false);
    const unreadCount = notifications.filter(n => !n.read).length;
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleToggle = () => {
        setIsOpen(prev => !prev);
        if (!isOpen && unreadCount > 0) {
            onMarkAsRead();
        }
    };
    
    return (
        <div className="static sm:relative" ref={dropdownRef}>
            <button onClick={handleToggle} className="relative p-2 text-gray-400 hover:text-white focus:outline-none">
                <BellIcon className="h-6 w-6" />
                {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 flex h-4 w-4">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500 text-white text-xs items-center justify-center">{unreadCount}</span>
                    </span>
                )}
            </button>
            {isOpen && (
                <div className="absolute mt-2 w-80 max-w-[calc(100vw-2rem)] bg-gray-900 border border-gray-700 rounded-lg shadow-xl z-50 left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:end-0">
                    <div className="p-3 font-semibold text-white border-b border-gray-700">Notifications</div>
                    <div className="max-h-96 overflow-y-auto">
                        {notifications.length > 0 ? (
                            notifications.map(n => (
                                <div key={n.id} className={`p-3 border-b border-gray-800 last:border-b-0 ${!n.read ? 'bg-yellow-500/10' : ''}`}>
                                    <p className="text-sm text-gray-300">{n.message}</p>
                                    <p className="text-xs text-gray-500 mt-1">{new Date(n.timestamp).toLocaleString()}</p>
                                </div>
                            ))
                        ) : (
                            <p className="p-4 text-sm text-gray-400">Aucune notification.</p>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

const Dashboard: React.FC<DashboardProps> = ({ user, onLogout }) => {
  const [activeView, setActiveView] = useState<View>('dashboard');
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [submissions, setSubmissions] = useState<ContentSubmission[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    const usersUnsubscribe = onSnapshot(collection(db, 'users'), (snapshot) => {
        const usersData = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })) as User[];
        setUsers(usersData);
    });

    const submissionsUnsubscribe = onSnapshot(collection(db, 'submissions'), (snapshot) => {
        const submissionsData = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })) as ContentSubmission[];
        setSubmissions(submissionsData);
    });

    let notificationsUnsubscribe: () => void;
    if (user.role === 'admin') {
        notificationsUnsubscribe = onSnapshot(collection(db, 'notifications'), (snapshot) => {
            const notificationsData = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })) as Notification[];
            setNotifications(notificationsData);
        });
    } else {
        const q = query(collection(db, 'notifications'), where('userId', '==', user.id));
        notificationsUnsubscribe = onSnapshot(q, (snapshot) => {
            const notificationsData = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })) as Notification[];
            setNotifications(notificationsData);
        });
    }

    return () => {
        usersUnsubscribe();
        submissionsUnsubscribe();
        notificationsUnsubscribe();
    };
  }, [user.id, user.role]);

  const userNotifications = useMemo(() => {
    const relevantNotifications = user.role === 'admin' 
        ? notifications
        : notifications.filter(n => n.userId === user.id);

    return relevantNotifications.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [notifications, user.id, user.role]);

  const handleMarkNotificationsAsRead = async () => {
    const unreadNotifications = userNotifications.filter(n => !n.read);
    if (unreadNotifications.length === 0) return;
    
    const updates = unreadNotifications.map(n => {
        const notifRef = doc(db, 'notifications', n.id);
        return updateDoc(notifRef, { read: true });
    });
    await Promise.all(updates);
  };

  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return <DashboardView user={user} users={users} />;
      case 'submit':
        return <SubmitContentView user={user} users={users} />;
      case 'history':
        return <TransactionHistoryView transactions={user.transactions || []} />;
      case 'payment':
        return <PaymentSettingsView user={user} users={users} />;
      case 'users':
        return user.role === 'admin' ? <UserManagementView users={users} /> : null;
      case 'submissions':
        return user.role === 'admin' ? <SubmissionsAdminView users={users} /> : null;
      case 'add-sale':
        return user.role === 'admin' ? <AddSaleView users={users} submissions={submissions} adminUser={user} /> : null;
      default:
        return <DashboardView user={user} users={users} />;
    }
  };
  
  const viewTitles: Record<View, string> = {
    dashboard: "Tableau de bord",
    submit: "Soumettre du contenu",
    history: "Historique",
    payment: "Paiements",
    users: "Gestion des utilisateurs",
    submissions: "Soumissions",
    'add-sale': "Enregistrer une vente"
  };

  const NavItem: React.FC<{
    view: View;
    icon: React.ReactElement<{ className?: string }>;
    label: string;
    adminOnly?: boolean;
    userOnly?: boolean;
  }> = ({ view, icon, label, adminOnly, userOnly }) => {
    if (adminOnly && user.role !== 'admin') return null;
    if (userOnly && user.role !== 'user') return null;

     const commonProps = {
        onClick: () => {
          setActiveView(view);
          setSidebarOpen(false);
        },
        className: `flex items-center w-full p-3 rounded-lg text-gray-300 hover:bg-gray-700 group ${activeView === view ? 'bg-gray-800 text-yellow-400' : ''}`,
    };

    return (
        <li>
            <button {...commonProps}>
                {React.cloneElement(icon, { className: `h-6 w-6 text-gray-400 group-hover:text-yellow-400 transition-colors duration-200 ${activeView === view ? 'text-yellow-400' : ''}` })}
                <span className="ms-3">{label}</span>
            </button>
        </li>
    );
  };
  
  return (
    <div className="flex min-h-screen bg-black text-gray-200">
      <aside className={`fixed top-0 left-0 z-40 w-64 h-screen transition-transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} sm:translate-x-0 bg-gray-900 border-r border-gray-800 flex flex-col`}>
        <div className="flex items-center ps-2.5 h-16 border-b border-gray-800 flex-shrink-0">
            <WastreamIcon className="h-8 w-8 text-yellow-400" />
            <span className="self-center text-xl font-semibold whitespace-nowrap text-white ms-2">Wastream TV</span>
        </div>
        <div className="flex-grow overflow-y-auto py-4 px-3">
          <ul className="space-y-2 font-medium">
            <NavItem view="dashboard" icon={<WastreamIcon />} label="Tableau de bord" />
            <NavItem view="submit" icon={<UploadIcon />} label="Soumettre du contenu" userOnly />
            <NavItem view="history" icon={<HistoryIcon />} label="Historique" />
            <NavItem view="payment" icon={<CreditCardIcon />} label="Paiements" />
            <NavItem view="add-sale" icon={<CreditCardIcon />} label="Enregistrer une vente" adminOnly />
            <NavItem view="submissions" icon={<DownloadIcon />} label="Soumissions" adminOnly />
            <NavItem view="users" icon={<UsersIcon />} label="Gestion des utilisateurs" adminOnly />
          </ul>
        </div>
        <div className="p-4 border-t border-gray-800 flex-shrink-0">
             <div className="flex items-center space-x-3 mb-3 mt-3">
                <div className="w-10 h-10 rounded-full bg-yellow-500 flex items-center justify-center font-bold text-gray-900">
                    {(user.name || '?').charAt(0).toUpperCase()}
                </div>
                <div className="text-left overflow-hidden">
                    <div className="font-medium text-white truncate">{user.name || 'Utilisateur'}</div>
                    <div className="text-sm text-gray-400 truncate">{user.email}</div>
                </div>
            </div>
             <button onClick={onLogout} className="flex items-center w-full p-3 mt-2 rounded-lg text-gray-300 hover:bg-red-800/50 hover:text-red-300 group transition-colors duration-200">
                <LogoutIcon className="h-6 w-6 text-gray-400 group-hover:text-red-300" />
                <span className="ms-3">Déconnexion</span>
             </button>
          </div>
      </aside>

      <div className="flex-1 sm:ms-64">
        <header className="sm:hidden flex justify-between items-center p-4 bg-gray-900 sticky top-0 z-30">
            <div className="flex items-center space-x-2 text-yellow-400">
                 <WastreamIcon className="h-8 w-8" />
                 <span className="self-center text-xl font-semibold whitespace-nowrap text-white">Wastream TV</span>
            </div>
            <div className="flex items-center">
                <NotificationBell notifications={userNotifications} onMarkAsRead={handleMarkNotificationsAsRead} />
                 <button onClick={onLogout} className="p-2 text-gray-400 hover:text-white">
                    <LogoutIcon className="h-6 w-6"/>
                 </button>
                <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="p-2 text-gray-400 hover:text-white">
                    <svg className="w-6 h-6" aria-hidden="true" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path clipRule="evenodd" fillRule="evenodd" d="M2 4.75A.75.75 0 012.75 4h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 4.75zm0 10.5a.75.75 0 01.75-.75h7.5a.75.75 0 010 1.5h-7.5a.75.75 0 01-.75-.75zM2 10a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 10z"></path></svg>
                </button>
            </div>
        </header>
        
        <div className="hidden sm:block sticky top-0 z-20 bg-black/80 backdrop-blur-sm border-b border-gray-800">
             <div className="flex justify-between items-center px-6 py-4">
                <h1 className="text-xl font-semibold text-white">{viewTitles[activeView]}</h1>
                <NotificationBell notifications={userNotifications} onMarkAsRead={handleMarkNotificationsAsRead} />
             </div>
        </div>

        <main className="p-4 sm:p-6">
          {renderView()}
        </main>
      </div>
      {isSidebarOpen && <div onClick={() => setSidebarOpen(false)} className="fixed inset-0 bg-black/50 z-30 sm:hidden"></div>}
    </div>
  );
};

export default Dashboard;
