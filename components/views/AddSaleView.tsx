import React, { useState, useMemo } from 'react';
import { User, ContentSubmission, Notification, Transaction, Sale } from '../../types'; // Import Sale type
import { db } from '../../firebaseConfig';
import { collection, addDoc, doc, updateDoc, arrayUnion, runTransaction } from 'firebase/firestore'; // Import arrayUnion
import { CreditCardIcon } from '../icons/Icons';

interface AddSaleViewProps {
    users: User[];
    submissions: ContentSubmission[];
    adminUser: User;
}

const AddSaleView: React.FC<AddSaleViewProps> = ({ users, submissions, adminUser }) => {
    const [selectedUserId, setSelectedUserId] = useState<string>('');
    const [selectedContentId, setSelectedContentId] = useState<string>('');
    const [salePrice, setSalePrice] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');

    const creators = useMemo(() => users.filter(u => u.role === 'user'), [users]);

    const userApprovedContent = useMemo(() => {
        if (!selectedUserId) return [];
        return submissions.filter(s => s.userId == selectedUserId && s.status === 'approved');
    }, [selectedUserId, submissions]);

    const handleUserChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setSelectedUserId(e.target.value);
        setSelectedContentId('');
    };

    const isFormValid = () => selectedUserId && selectedContentId && salePrice && parseFloat(salePrice) > 0;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!isFormValid()) {
            alert("Veuillez remplir tous les champs correctement.");
            return;
        }

        setIsLoading(true);
        setSuccessMessage('');

        const price = parseFloat(salePrice);
        const creatorEarning = price * 0.70;
        const adminCommission = price * 0.30;

        const selectedContent = userApprovedContent.find(c => c.id === selectedContentId);
        
        if (!selectedContent) {
            alert("Contenu sélectionné invalide.");
            setIsLoading(false);
            return;
        }

        try {
            const saleDate = new Date();
            
            // CRITICAL FIX: Update salesHistory along with the balance in one transaction.
            await runTransaction(db, async (transaction) => {
                const userRef = doc(db, "users", String(selectedUserId));
                const adminRef = doc(db, "users", String(adminUser.id));
                const contentSaleRef = doc(db, `users/${selectedUserId}/contentSales`, selectedContentId);

                const userDoc = await transaction.get(userRef);
                const adminDoc = await transaction.get(adminRef);
                const contentSaleDoc = await transaction.get(contentSaleRef);

                if (!userDoc.exists() || !adminDoc.exists()) {
                    throw new Error("Utilisateur ou administrateur introuvable.");
                }

                const selectedUser = userDoc.data() as User;
                const newBalance = (selectedUser.balance || 0) + creatorEarning;
                
                const newSale: Sale = {
                    id: doc(collection(db, 'sales')).id, // Generate a unique ID for the sale
                    date: saleDate.toISOString(),
                    contentTitle: selectedContent.title,
                    price: price, // This is the full price of the sale
                    earning: creatorEarning, // This is the creator's cut
                };

                // Atomically update balance and sales history
                transaction.update(userRef, { 
                    balance: newBalance, 
                    salesHistory: arrayUnion(newSale) 
                });

                const newTransaction: Omit<Transaction, 'id'> = {
                    date: saleDate.toISOString(),
                    description: `Vente de \"${selectedContent.title}\"`, 
                    amount: creatorEarning,
                    status: 'completed',
                };
                const transactionRef = doc(collection(db, `users/${selectedUserId}/transactions`));
                transaction.set(transactionRef, newTransaction);

                 if (contentSaleDoc.exists()) {
                    const currentSales = contentSaleDoc.data().sales || 0;
                    const currentRevenue = contentSaleDoc.data().revenue || 0;
                    transaction.update(contentSaleRef, {
                        sales: currentSales + 1,
                        revenue: currentRevenue + creatorEarning,
                    });
                } else {
                    transaction.set(contentSaleRef, {
                        contentId: selectedContentId,
                        title: selectedContent.title,
                        category: selectedContent.category,
                        sales: 1,
                        revenue: creatorEarning,
                        price: price
                    });
                }

                const currentAdminBalance = adminDoc.data().balance || 0;
                transaction.update(adminRef, { balance: currentAdminBalance + adminCommission });
            });

            const newNotification: Omit<Notification, 'id'> = {
                userId: selectedUserId,
                message: `Félicitations ! Votre contenu \"${selectedContent.title}\" a été vendu pour ${price.toFixed(2)} $. Vos gains: ${creatorEarning.toFixed(2)} $.`,
                read: false,
                timestamp: saleDate.toISOString(),
                type: 'payment',
            };
            await addDoc(collection(db, 'notifications'), newNotification);

            const selectedCreator = creators.find(c => c.id == selectedUserId);
            setSuccessMessage(`Vente ajoutée avec succès pour ${selectedCreator?.name || 'l\'utilisateur'} !`);
            setSelectedUserId('');
            setSelectedContentId('');
            setSalePrice('');
        } catch (error) {
            console.error("Error adding sale: ", error);
            alert("Une erreur s'est produite lors de l'ajout de la vente.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="bg-gray-900 rounded-xl shadow-lg p-4 sm:p-8 max-w-2xl mx-auto">
            <div className="flex items-center space-x-3 mb-6">
                <CreditCardIcon className="h-6 w-6 text-yellow-400" />
                <h2 className="text-xl font-semibold text-white">Enregistrer une nouvelle vente</h2>
            </div>

            {successMessage && (
                <div className="bg-green-500/10 border border-green-500/30 text-green-300 text-sm rounded-lg p-4 mb-6">
                    {successMessage}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label htmlFor="user-select" className="block text-sm font-medium text-gray-300">
                        1. Sélectionner un créateur
                    </label>
                    <select
                        id="user-select"
                        value={selectedUserId}
                        onChange={handleUserChange}
                        disabled={isLoading}
                        className="mt-1 w-full px-3 py-2 border border-gray-700 bg-black rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500 disabled:bg-gray-800"
                    >
                        <option value="" disabled>-- Choisir un utilisateur --</option>
                        {creators.map(creator => (
                            <option key={creator.id} value={creator.id}>{creator.name} ({creator.email})</option>
                        ))}
                    </select>
                </div>

                <div>
                    <label htmlFor="content-select" className="block text-sm font-medium text-gray-300">
                        2. Sélectionner un contenu validé
                    </label>
                    <select
                        id="content-select"
                        value={selectedContentId}
                        onChange={(e) => setSelectedContentId(e.target.value)}
                        disabled={!selectedUserId || isLoading}
                        className="mt-1 w-full px-3 py-2 border border-gray-700 bg-black rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500 disabled:bg-gray-800"
                    >
                        <option value="" disabled>-- Choisir un contenu --</option>
                        {userApprovedContent.map(content => (
                            <option key={content.id} value={content.id}>{content.title}</option>
                        ))}
                    </select>
                </div>

                <div>
                    <label htmlFor="sale-price" className="block text-sm font-medium text-gray-300">
                        3. Tarif de la vente ($)
                    </label>
                    <input
                        id="sale-price"
                        type="number"
                        step="0.01"
                        min="0"
                        value={salePrice}
                        onChange={(e) => setSalePrice(e.target.value)}
                        disabled={isLoading}
                        placeholder="Ex: 29.99"
                        className="mt-1 w-full px-3 py-2 border border-gray-700 bg-black rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500 disabled:bg-gray-800"
                    />
                </div>

                <div className="flex justify-end pt-4 border-t border-gray-800">
                    <button
                        type="submit"
                        disabled={!isFormValid() || isLoading}
                        className="px-8 py-3 text-sm font-semibold text-gray-900 bg-yellow-500 rounded-md hover:bg-yellow-600 disabled:bg-gray-600 disabled:cursor-not-allowed flex items-center"
                    >
                        {isLoading ? (
                            <>
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Enregistrement...
                            </>
                        ) : 'Valider la vente'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AddSaleView;
