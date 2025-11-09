import React, { useState, useEffect } from 'react';
import { User, ContentSale, Transaction } from '../../types';
import { UsersIcon, PlusIcon, CloseIcon, PencilIcon, TrashIcon } from '../icons/Icons';
import { db } from '../../firebaseConfig';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { doc, updateDoc, collection, addDoc, writeBatch } from 'firebase/firestore';

interface UserManagementViewProps {
  users: User[];
  onUserAdded: () => void;
}

const UserManagementView: React.FC<UserManagementViewProps> = ({ users, onUserAdded }) => {
    const [isAddModalOpen, setAddModalOpen] = useState(false);
    const [isManageModalOpen, setManageModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [originalUser, setOriginalUser] = useState<User | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    
    const [newUser, setNewUser] = useState({ name: '', email: '', password: '', country: '', role: 'user' as User['role'] });
    
    const [newSale, setNewSale] = useState({ title: '', category: '', sales: 0, price: 0 });
    const [newTransaction, setNewTransaction] = useState({ description: '', amount: 0, status: 'completed' as Transaction['status'] });


    useEffect(() => {
        if (!isManageModalOpen) {
            setEditingUser(null);
            setOriginalUser(null);
        }
    }, [isManageModalOpen]);
    
    const handleOpenManageModal = (user: User) => {
        const userWithDefaults = {
            ...user,
            balance: user.balance ?? 0,
            contentSales: user.contentSales ?? [],
            transactions: user.transactions ?? [],
        };
        const deepCopy = JSON.parse(JSON.stringify(userWithDefaults));
        setEditingUser(deepCopy);
        setOriginalUser(deepCopy);
        setManageModalOpen(true);
    };

    const handleSaveUser = async () => {
        if (editingUser && originalUser) {
            try {
                const batch = writeBatch(db);
                const userRef = doc(db, "users", editingUser.id);
    
                const { id, ...userDataForUpdate } = editingUser;
                batch.update(userRef, userDataForUpdate);
    
                const originalSaleIds = new Set(originalUser.contentSales.map(s => s.id));
                const newSales = editingUser.contentSales.filter(s => !originalSaleIds.has(s.id));
    
                if (newSales.length > 0) {
                    const salesCollectionRef = collection(db, "sales");
                    newSales.forEach(sale => {
                        const saleDoc = {
                            userId: editingUser.id,
                            userEmail: editingUser.email,
                            ...sale,
                            saleDate: new Date().toISOString(),
                        };
                        batch.set(doc(salesCollectionRef), saleDoc);
                    });
    
                    const totalNewRevenue = newSales.reduce((acc, current) => acc + current.revenue, 0);
                    const newBalance = (editingUser.balance || 0) + totalNewRevenue;
                    batch.update(userRef, { balance: newBalance });
                }
    
                await batch.commit();
                setManageModalOpen(false);
            } catch (error) {
                console.error("Error updating user and adding sales: ", error);
                alert("Error updating user.");
            }
        }
    };
    
    const handleAddUser = async () => {
        const functions = getFunctions();
        const createUser = httpsCallable(functions, 'createUser');
        try {
            await createUser({
                email: newUser.email,
                password: newUser.password,
                displayName: newUser.name,
                role: newUser.role,
                country: newUser.country
            });
            setNewUser({ name: '', email: '', password: '', country: '', role: 'user' });
            setAddModalOpen(false);
            onUserAdded(); // Callback to refresh the user list
        } catch (error) {
            console.error("Error creating user: ", error);
            alert(`Error creating user: ${(error as any).message}`);
        }
    };

    const handleFieldChange = (field: keyof User, value: any) => {
        if (editingUser) {
            setEditingUser({ ...editingUser, [field]: value });
        }
    };

    const addContentSale = () => {
        if (editingUser && newSale.title && newSale.price > 0 && newSale.sales > 0) {
            const sale: ContentSale = { 
                ...newSale, 
                id: `CS${Date.now()}`,
                revenue: newSale.sales * newSale.price
            };
            handleFieldChange('contentSales', [...editingUser.contentSales, sale]);
            setNewSale({ title: '', category: '', sales: 0, price: 0 });
        }
    };

    const removeContentSale = (saleId: string) => {
        if (editingUser) {
            handleFieldChange('contentSales', editingUser.contentSales.filter(s => s.id !== saleId));
        }
    };

    const addTransaction = () => {
        if (editingUser && newTransaction.description) {
            const transaction: Transaction = {
                ...newTransaction,
                id: `TXN${Date.now()}`,
                date: new Date().toISOString().split('T')[0]
            };
            handleFieldChange('transactions', [...editingUser.transactions, transaction]);
            setNewTransaction({ description: '', amount: 0, status: 'completed' });
        }
    };

    const removeTransaction = (txnId: string) => {
        if (editingUser) {
            handleFieldChange('transactions', editingUser.transactions.filter(t => t.id !== txnId));
        }
    };
    
    const filteredUsers = users.filter(user =>
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
    );
    
    const getStatusText = (status: 'active' | 'suspended') => {
        return status === 'active' ? "Actif" : "Suspendu";
    };

    return (
    <>
      <div className="bg-gray-900 rounded-xl shadow-lg p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <div className="flex items-center space-x-3">
                <UsersIcon className="h-6 w-6 text-yellow-400" />
                <h2 className="text-xl font-semibold text-white">Gestion des utilisateurs</h2>
            </div>
            <button onClick={() => setAddModalOpen(true)} className="flex items-center space-x-2 px-4 py-2 bg-yellow-500 text-gray-900 rounded-lg font-semibold hover:bg-yellow-600 transition-colors">
                <PlusIcon className="h-5 w-5"/>
                <span>Ajouter un utilisateur</span>
            </button>
        </div>
        
        <div className="mb-4">
            <input
                type="text"
                placeholder="Rechercher par nom ou email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full max-w-sm px-3 py-2 border border-gray-700 bg-black text-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"
            />
        </div>

        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-400">
            <thead className="text-xs text-gray-400 uppercase bg-gray-800/50">
              <tr>
                <th scope="col" className="px-6 py-3">Nom</th>
                <th scope="col" className="px-6 py-3">Email</th>
                <th scope="col" className="px-6 py-3">Pays</th>
                <th scope="col" className="px-6 py-3">Rôle</th>
                <th scope="col" className="px-6 py-3">Solde</th>
                <th scope="col" className="px-6 py-3">Statut</th>
                <th scope="col" className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id} className="border-b border-gray-800 hover:bg-gray-800/30">
                  <th scope="row" className="px-6 py-4 font-medium text-white whitespace-nowrap">{user.name}</th>
                  <td className="px-6 py-4">{user.email}</td>
                  <td className="px-6 py-4">{user.country}</td>
                  <td className="px-6 py-4 capitalize">{user.role}</td>
                  <td className="px-6 py-4">${(user.balance ?? 0).toFixed(2)}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${user.status === 'active' ? 'bg-green-500/20 text-green-400' : 'bg-amber-500/20 text-amber-400'}`}>
                      {getStatusText(user.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => handleOpenManageModal(user)} className="font-medium text-yellow-400 hover:underline">
                      Gérer
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <div className="sm:hidden grid grid-cols-1 gap-4">
            {filteredUsers.map((user) => (
                <div key={user.id} className="bg-gray-800 rounded-lg p-4 shadow-md">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="font-semibold text-white">{user.name}</h3>
                            <p className="text-sm text-gray-400">{user.email}</p>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${user.status === 'active' ? 'bg-green-500/20 text-green-400' : 'bg-amber-500/20 text-amber-400'}`}>
                           {getStatusText(user.status)}
                        </span>
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                        <div>
                            <p className="text-gray-500">Pays</p>
                            <p className="text-gray-300">{user.country}</p>
                        </div>
                        <div>
                            <p className="text-gray-500">Rôle</p>
                            <p className="text-gray-300 capitalize">{user.role}</p>
                        </div>
                        <div>
                            <p className="text-gray-500">Solde</p>
                            <p className="text-gray-300">${(user.balance ?? 0).toFixed(2)}</p>
                        </div>
                    </div>
                    <div className="mt-4 pt-4 border-t border-gray-700 text-right">
                        <button onClick={() => handleOpenManageModal(user)} className="font-medium text-yellow-400 hover:underline">
                        Gérer
                        </button>
                    </div>
                </div>
            ))}
        </div>
      </div>
      
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <div className="bg-gray-900 rounded-xl shadow-lg w-full max-w-md border border-gray-800">
                <div className="flex justify-between items-center p-4 border-b border-gray-800">
                    <h3 className="text-lg font-semibold text-white">Ajouter un nouvel utilisateur</h3>
                    <button onClick={() => setAddModalOpen(false)}><CloseIcon className="h-6 w-6 text-gray-400 hover:text-white"/></button>
                </div>
                <div className="p-4 sm:p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-300">Nom complet</label>
                        <input type="text" value={newUser.name} onChange={(e) => setNewUser({...newUser, name: e.target.value})} className="mt-1 w-full px-3 py-2 border border-gray-700 bg-black rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"/>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300">Adresse email</label>
                        <input type="email" value={newUser.email} onChange={(e) => setNewUser({...newUser, email: e.target.value})} className="mt-1 w-full px-3 py-2 border border-gray-700 bg-black rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"/>
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-300">Mot de passe</label>
                        <input type="password" value={newUser.password} onChange={(e) => setNewUser({...newUser, password: e.target.value})} className="mt-1 w-full px-3 py-2 border border-gray-700 bg-black rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"/>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300">Pays</label>
                        <input type="text" value={newUser.country} onChange={(e) => setNewUser({...newUser, country: e.target.value})} className="mt-1 w-full px-3 py-2 border border-gray-700 bg-black rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500"/>
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-300">Rôle</label>
                         <select value={newUser.role} onChange={(e) => setNewUser({...newUser, role: e.target.value as User['role']})} className="mt-1 w-full px-3 py-2 border border-gray-700 bg-black rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500">
                            <option value="user">Utilisateur</option>
                            <option value="admin">Admin</option>
                        </select>
                    </div>
                </div>
                 <div className="flex justify-end p-4 bg-gray-800/50 rounded-b-xl">
                    <button onClick={handleAddUser} className="px-6 py-2 text-sm font-medium text-gray-900 bg-yellow-500 rounded-md hover:bg-yellow-600">
                        Créer l'utilisateur
                    </button>
                </div>
            </div>
        </div>
      )}

      {isManageModalOpen && editingUser && (
         <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <div className="bg-gray-900 rounded-xl shadow-lg w-full max-w-4xl border border-gray-800 flex flex-col max-h-[90vh]">
                <div className="flex justify-between items-center p-4 border-b border-gray-800 flex-shrink-0">
                    <h3 className="text-lg font-semibold text-white">{`Gérer: ${editingUser.name}`}</h3>
                    <button onClick={() => setManageModalOpen(false)}><CloseIcon className="h-6 w-6 text-gray-400 hover:text-white"/></button>
                </div>
                <div className="p-4 md:p-6 space-y-6 overflow-y-auto">
                    <section>
                        <h4 className="font-semibold text-yellow-400 mb-3">Informations de base</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                             <div>
                                <label className="block text-sm font-medium text-gray-300">Nom</label>
                                <input type="text" value={editingUser.name} onChange={e => handleFieldChange('name', e.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-700 bg-black rounded-md"/>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300">Email</label>
                                <input type="email" value={editingUser.email} disabled className="mt-1 w-full px-3 py-2 border border-gray-700 bg-gray-800 rounded-md text-gray-400"/>
                            </div>
                             <div>
                                <label className="block text-sm font-medium text-gray-300">Pays</label>
                                <input type="text" value={editingUser.country} onChange={e => handleFieldChange('country', e.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-700 bg-black rounded-md"/>
                            </div>
                             <div>
                                <label className="block text-sm font-medium text-gray-300">Rôle</label>
                                <select value={editingUser.role} onChange={e => handleFieldChange('role', e.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-700 bg-black rounded-md">
                                    <option value="user">Utilisateur</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300">Solde ($)</label>
                                <input type="number" value={editingUser.balance} onChange={e => handleFieldChange('balance', parseFloat(e.target.value))} className="mt-1 w-full px-3 py-2 border border-gray-700 bg-black rounded-md"/>
                            </div>
                             <div>
                                <label className="block text-sm font-medium text-gray-300">Statut</label>
                                <select value={editingUser.status} onChange={e => handleFieldChange('status', e.target.value)} className="mt-1 w-full px-3 py-2 border border-gray-700 bg-black rounded-md">
                                    <option value="active">Actif</option>
                                    <option value="suspended">Suspendu</option>
                                </select>
                            </div>
                        </div>
                    </section>
                    
                     <section>
                        <h4 className="font-semibold text-yellow-400 mb-3">Ventes de Contenu</h4>
                         <div className="rounded-lg border border-gray-800 max-h-48 overflow-y-auto mb-3">
                            {(editingUser.contentSales || []).map(sale => (
                                <div key={sale.id} className="flex items-center justify-between p-2 border-b border-gray-800 last:border-b-0">
                                    <div className="text-sm">
                                        <p className="text-white font-medium">{sale.title}</p>
                                        <p className="text-gray-400">{`${sale.sales} ventes @ $${sale.price.toFixed(2)} · Total: $${sale.revenue.toFixed(2)}`}</p>
                                    </div>
                                    <button onClick={() => removeContentSale(sale.id)}><TrashIcon className="h-5 w-5 text-gray-500 hover:text-red-500"/></button>
                                </div>
                            ))}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 items-end p-2 bg-gray-800/50 rounded-lg">
                            <input value={newSale.title} onChange={e => setNewSale({...newSale, title: e.target.value})} placeholder="Titre" className="text-sm w-full px-2 py-1.5 border border-gray-700 bg-black rounded-md sm:col-span-2"/>
                            <input value={newSale.category} onChange={e => setNewSale({...newSale, category: e.target.value})} placeholder="Catégorie" className="text-sm w-full px-2 py-1.5 border border-gray-700 bg-black rounded-md"/>
                            <input type="number" value={newSale.sales} onChange={e => setNewSale({...newSale, sales: parseInt(e.target.value) || 0})} placeholder="Ventes" className="text-sm w-full px-2 py-1.5 border border-gray-700 bg-black rounded-md"/>
                            <input type="number" value={newSale.price} onChange={e => setNewSale({...newSale, price: parseFloat(e.target.value) || 0})} placeholder="Tarif" className="text-sm w-full px-2 py-1.5 border border-gray-700 bg-black rounded-md"/>
                            <button onClick={addContentSale} className="px-3 py-1.5 text-sm bg-yellow-500 text-gray-900 rounded-md sm:col-span-5">Ajouter Vente</button>
                        </div>
                    </section>
                    
                    <section>
                         <h4 className="font-semibold text-yellow-400 mb-3">Transactions</h4>
                          <div className="rounded-lg border border-gray-800 max-h-48 overflow-y-auto mb-3">
                            {(editingUser.transactions || []).map(txn => (
                                <div key={txn.id} className="flex items-center justify-between p-2 border-b border-gray-800 last:border-b-0">
                                    <div className="text-sm">
                                        <p className="text-white font-medium">{txn.description}</p>
                                        <p className="text-gray-400">{`${txn.date} · $${txn.amount.toFixed(2)} · ${txn.status}`}</p>
                                    </div>
                                    <button onClick={() => removeTransaction(txn.id)}><TrashIcon className="h-5 w-5 text-gray-500 hover:text-red-500"/></button>
                                </div>
                            ))}
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 items-end p-2 bg-gray-800/50 rounded-lg">
                            <input value={newTransaction.description} onChange={e => setNewTransaction({...newTransaction, description: e.target.value})} placeholder="Description" className="text-sm w-full px-2 py-1.5 border border-gray-700 bg-black rounded-md"/>
                            <input type="number" value={newTransaction.amount} onChange={e => setNewTransaction({...newTransaction, amount: parseFloat(e.target.value)})} placeholder="Montant" className="text-sm w-full px-2 py-1.5 border border-gray-700 bg-black rounded-md"/>
                            <button onClick={addTransaction} className="px-3 py-1.5 text-sm bg-yellow-500 text-gray-900 rounded-md">Ajouter Transaction</button>
                        </div>
                    </section>
                </div>

                <div className="flex justify-end p-4 bg-gray-800/50 rounded-b-xl flex-shrink-0">
                    <button onClick={handleSaveUser} className="px-6 py-2 text-sm font-medium text-gray-900 bg-yellow-500 rounded-md hover:bg-yellow-600">
                        Enregistrer les modifications
                    </button>
                </div>
            </div>
        </div>
      )}
    </>
  );
};

export default UserManagementView;