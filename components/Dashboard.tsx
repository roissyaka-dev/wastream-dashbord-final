import React, { useState, useMemo, useEffect, useRef } from 'react';
import { User, ContentSubmission, Notification, Sale, Transaction } from '../types';
import { LogoutIcon, CreditCardIcon, HistoryIcon, UploadIcon, UsersIcon, WastreamIcon, DownloadIcon, BellIcon, ChevronRightIcon, BanknoteIcon } from './icons/Icons';
import DashboardView from './views/DashboardView';
import SubmitContentView from './views/SubmitContentView';
import TransactionHistoryView from './views/TransactionHistoryView';
import PaymentSettingsView from './views/PaymentSettingsView';
import UserManagementView from './views/UserManagementView';
import SubmissionsAdminView from './views/SubmissionsAdminView';
import AddSaleView from './views/AddSaleView';
import FinancesView from './views/FinancesView';
import { db } from '../firebaseConfig';
import { collection, onSnapshot, query, where, doc, updateDoc } from 'firebase/firestore';

interface DashboardProps {
  user: User;
  onLogout: () => void;
}

type View = 'dashboard' | 'submit' | 'history' | 'payment' | 'finances' | 'users' | 'submissions' | 'add-sale';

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

interface UserDashboardViewProps {
    user: User;
    onNavigate: (view: View) => void;
}

const UserDashboardView: React.FC<UserDashboardViewProps> = ({ user, onNavigate }) => {
    const recentHistory = useMemo(() => {
        const mappedSales = (user.salesHistory || []).map(sale => ({ id: sale.id, date: sale.date, description: `Vente: ${sale.contentTitle}`, amount: sale.earning, type: 'Vente' as const }));
        const mappedTransactions = (user.transactions || []).map(trans => ({ ...trans, type: 'Transaction' as const }));
        return [...mappedSales, ...mappedTransactions]
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
            .slice(0, 3);
    }, [user.salesHistory, user.transactions]);

    return (
        <div className="space-y-6">
             <h1 className="text-2xl font-bold text-white">Bienvenue, {user.name}!</h1>
            <div className="bg-gray-800 p-6 rounded-lg flex flex-col items-center justify-center text-center">
                <h3 className="text-lg font-semibold text-white mb-4">Action Rapide</h3>
                <button onClick={() => onNavigate('submit')} className="bg-yellow-500 text-gray-900 font-bold py-3 px-8 rounded-lg hover:bg-yellow-400 transition-colors duration-200 flex items-center shadow-lg transform hover:scale-105">
                    <UploadIcon className="h-6 w-6 me-3" />
                    Soumettre un nouveau contenu
                </button>
            </div>

            <div onClick={() => onNavigate('history')} className="bg-gray-800 p-6 rounded-lg hover:bg-gray-700/50 cursor-pointer transition-colors">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold text-white">Historique Récent</h3>
                    <span className="text-sm text-yellow-400 font-semibold flex items-center">Voir tout <ChevronRightIcon className="h-4 w-4 ms-1" /></span>
                </div>
                <div className="space-y-3">
                    {recentHistory.length > 0 ? recentHistory.map(item => (
                        <div key={item.id} className="flex justify-between items-center text-sm p-2 bg-gray-900/50 rounded-md">
                            <span className="text-gray-300 truncate pr-4">{item.description}</span>
                            <span className={`font-semibold whitespace-nowrap ${item.type === 'Vente' ? 'text-green-400' : 'text-yellow-400'}`}>${item.amount.toFixed(2)}</span>
                        </div>
                    )) : (
                        <p className="text-gray-400 text-sm">Aucune transaction récente.</p>
                    )}
                </div>
            </div>
        </div>
    );
};


const Dashboard: React.FC<DashboardProps> = ({ user, onLogout }) => {
  const [activeView, setActiveView] = useState<View>('dashboard');
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<User>(user);
  const [users, setUsers] = useState<User[]>([]);
  const [submissions, setSubmissions] = useState<ContentSubmission[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    if (!user.id) return;
    const userDocRef = doc(db, 'users', user.id);
    const unsubscribe = onSnapshot(userDocRef, (doc) => {
      if (doc.exists()) setCurrentUser({ id: doc.id, ...doc.data() } as User);
    });
    return () => unsubscribe();
  }, [user.id]);
  
  useEffect(() => {
    if (!currentUser.id) return;

    let usersUnsubscribe = () => {};
    let submissionsUnsubscribe = () => {};
    let notificationsUnsubscribe = () => {};

    if (currentUser.role === 'admin') {
      const usersQuery = query(collection(db, 'users'));
      usersUnsubscribe = onSnapshot(usersQuery, (snapshot) => {
        setUsers(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })) as User[]);
      });

      const submissionsQuery = query(collection(db, 'submissions'));
      submissionsUnsubscribe = onSnapshot(submissionsQuery, (snapshot) => {
        setSubmissions(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })) as ContentSubmission[]);
      });

      const notifQuery = query(collection(db, 'notifications'));
      notificationsUnsubscribe = onSnapshot(notifQuery, (snapshot) => {
        setNotifications(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Notification)));
      });
    } else {
      setUsers([]);
      setSubmissions([]);
      const notifQuery = query(collection(db, 'notifications'), where('userId', '==', currentUser.id));
      notificationsUnsubscribe = onSnapshot(notifQuery, (snapshot) => {
        setNotifications(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Notification)));
      });
    }

    return () => {
      usersUnsubscribe();
      submissionsUnsubscribe();
      notificationsUnsubscribe();
    };
  }, [currentUser.id, currentUser.role]);

  const userNotifications = useMemo(() => {
    return notifications.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [notifications]);

  const handleMarkNotificationsAsRead = async () => {
    const unread = userNotifications.filter(n => !n.read && n.id);
    if (unread.length === 0) return;
    try {
        await Promise.all(unread.map(n => updateDoc(doc(db, 'notifications', n.id), { read: true })));
    } catch (error) { console.error("Error marking notifications as read:", error); }
  };

  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return currentUser.role === 'admin' 
            ? <DashboardView user={currentUser} users={users} />
            : <UserDashboardView user={currentUser} onNavigate={setActiveView} />;
      case 'submit':
        return <SubmitContentView user={currentUser} users={users} />;
      case 'finances':
        return <FinancesView user={currentUser} />;
      case 'history':
        return <TransactionHistoryView transactions={currentUser.transactions || []} salesHistory={currentUser.salesHistory || []} />;
      case 'payment':
        return <PaymentSettingsView user={currentUser} users={users} />;
      case 'users':
        return currentUser.role === 'admin' ? <UserManagementView users={users} onUserAdded={() => {}} /> : null;
      case 'submissions':
        return currentUser.role === 'admin' ? <SubmissionsAdminView users={users} /> : null;
      case 'add-sale':
        return currentUser.role === 'admin' ? <AddSaleView users={users} submissions={submissions} adminUser={currentUser} /> : null;
      default:
        return currentUser.role === 'admin' 
            ? <DashboardView user={currentUser} users={users} />
            : <UserDashboardView user={currentUser} onNavigate={setActiveView} />;
    }
  };
  
  const viewTitles: Record<View, string> = { dashboard: "Tableau de bord", finances: "Finances", submit: "Soumettre du contenu", history: "Historique", payment: "Paiements", users: "Gestion des utilisateurs", submissions: "Soumissions", 'add-sale': "Enregistrer une vente" };

  const NavItem: React.FC<{
    view: View;
    icon: React.ReactElement<{ className?: string }>;
    label: string;
    adminOnly?: boolean;
    userOnly?: boolean;
  }> = ({ view, icon, label, adminOnly, userOnly }) => {
    if ((adminOnly && currentUser.role !== 'admin') || (userOnly && currentUser.role !== 'user')) return null;
    return (
        <li>
            <button onClick={() => { setActiveView(view); setSidebarOpen(false); }} className={`flex items-center w-full p-3 rounded-lg text-gray-300 hover:bg-gray-700 group ${activeView === view ? 'bg-gray-800 text-yellow-400' : ''}`}>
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
            <NavItem view="finances" icon={<BanknoteIcon />} label="Finances" userOnly />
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
                <div className="w-10 h-10 rounded-full bg-yellow-500 flex items-center justify-center font-bold text-gray-900">{(currentUser.name || '?').charAt(0).toUpperCase()}</div>
                <div className="text-left overflow-hidden">
                    <div className="font-medium text-white truncate">{currentUser.name || 'Utilisateur'}</div>
                    <div className="text-sm text-gray-400 truncate">{currentUser.email}</div>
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
