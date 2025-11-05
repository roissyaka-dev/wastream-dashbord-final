import React, { useState, useEffect } from 'react';
import { CreditCardIcon } from '../icons/Icons';
import { User, Notification } from '../../types';
import { db } from '../../firebaseConfig';
import { doc, updateDoc, addDoc, collection } from 'firebase/firestore';

interface PaymentSettingsViewProps {
  user: User;
  users: User[];
}

const PaymentSettingsView: React.FC<PaymentSettingsViewProps> = ({ user, users }) => {
  const [paymentMethod, setPaymentMethod] = useState('');
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    if (user.paymentMethod) {
      setPaymentMethod(user.paymentMethod);
    }
  }, [user]);


  const handleSave = async () => {
    if(user.paymentMethod === paymentMethod) return;

    try {
        const userRef = doc(db, 'users', user.id);
        await updateDoc(userRef, { paymentMethod });

        const currentUser = users.find(u => u.id === user.id);
        const newNotification: Omit<Notification, 'id'> = {
            userId: 'admin',
            message: `${currentUser?.name || 'Un utilisateur'} a mis à jour ses informations de paiement.`,
            read: false,
            timestamp: new Date().toISOString(),
            type: 'payment',
        };
        await addDoc(collection(db, 'notifications'), newNotification);

        setIsSaved(true);
        setTimeout(() => setIsSaved(false), 3000);
    } catch (error) {
        console.error("Error updating payment settings: ", error);
        alert("Une erreur s'est produite lors de la sauvegarde.");
    }
  };
  
  if (user.role === 'admin') {
      const creators = users.filter(u => u.role === 'user');
      return (
        <div className="bg-gray-900 rounded-xl shadow-lg p-4 sm:p-6">
            <div className="flex items-center space-x-3 mb-6">
                <CreditCardIcon className="h-6 w-6 text-yellow-400" />
                <h2 className="text-xl font-semibold text-white">Informations de paiement des créateurs</h2>
            </div>
            
            <div className="hidden sm:block overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-400">
                    <thead className="text-xs text-gray-400 uppercase bg-gray-800/50">
                        <tr>
                            <th scope="col" className="px-6 py-3">Nom de l'utilisateur</th>
                            <th scope="col" className="px-6 py-3">Pays</th>
                            <th scope="col" className="px-6 py-3">Moyen de paiement configuré</th>
                        </tr>
                    </thead>
                    <tbody>
                        {creators.map((creator) => (
                            <tr key={creator.id} className="border-b border-gray-800 hover:bg-gray-800/30">
                                <th scope="row" className="px-6 py-4 font-medium text-white whitespace-nowrap">
                                    {creator.name}
                                </th>
                                <td className="px-6 py-4">{creator.country}</td>
                                <td className="px-6 py-4">
                                    {creator.paymentMethod ? (
                                        <span className="font-mono text-gray-300">{creator.paymentMethod}</span>
                                    ) : (
                                        <span className="text-gray-500">Non configuré</span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="sm:hidden grid grid-cols-1 gap-4">
                {creators.map((creator) => (
                    <div key={creator.id} className="bg-gray-800 rounded-lg p-4 shadow-md">
                        <h3 className="font-semibold text-white">{creator.name}</h3>
                        <p className="text-sm text-gray-400">{creator.country}</p>
                        <div className="mt-4 pt-4 border-t border-gray-700">
                            <p className="text-sm text-gray-500 mb-1">Moyen de paiement configuré</p>
                            {creator.paymentMethod ? (
                                <p className="font-mono text-gray-300 text-sm break-words">{creator.paymentMethod}</p>
                            ) : (
                                <p className="text-sm text-gray-500">Non configuré</p>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
      );
  }

  return (
    <div className="bg-gray-900 rounded-xl shadow-lg p-4 sm:p-6 max-w-2xl mx-auto">
      <div className="flex items-center space-x-3 mb-6">
        <CreditCardIcon className="h-6 w-6 text-yellow-400" />
        <h2 className="text-xl font-semibold">Configurer les moyens de paiement</h2>
      </div>
      
      <p className="text-gray-400 mb-4">
        Veuillez indiquer votre moyen de paiement préféré pour recevoir vos gains. Exemples : PayPal (votre@email.com), Virement bancaire (IBAN: FR...), etc.
      </p>

      <div className="space-y-4">
        <div>
          <label htmlFor="paymentMethod" className="block text-sm font-medium text-gray-300 mb-2">
            Moyen de paiement de préférence
          </label>
          <textarea
            id="paymentMethod"
            rows={4}
            className="w-full px-3 py-2 border border-gray-800 bg-black text-gray-300 placeholder-gray-500 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500 transition-colors"
            placeholder="Entrez ici vos informations de paiement..."
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
          />
        </div>
        
        <div className="flex justify-end items-center">
          {isSaved && <p className="text-sm text-green-400 mr-4">Enregistré avec succès !</p>}
          <button
            onClick={handleSave}
            disabled={!paymentMethod || user.paymentMethod === paymentMethod}
            className="px-6 py-2 border border-transparent text-sm font-medium rounded-md text-gray-900 bg-yellow-500 hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-yellow-500 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors duration-200"
          >
            Enregistrer
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentSettingsView;
