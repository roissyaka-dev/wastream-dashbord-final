import React from 'react';
import { Transaction } from '../../types';
import { HistoryIcon } from '../icons/Icons';

const statusStyles = {
    completed: 'bg-green-500/20 text-green-400',
    pending: 'bg-amber-500/20 text-amber-400',
    failed: 'bg-red-500/20 text-red-400',
};

interface TransactionHistoryViewProps {
    transactions: Transaction[];
}

const TransactionHistoryView: React.FC<TransactionHistoryViewProps> = ({ transactions }) => {

    const getStatusText = (status: 'completed' | 'pending' | 'failed') => {
        switch (status) {
            case 'completed': return "Complété";
            case 'pending': return "En attente";
            case 'failed': return "Échoué";
        }
    };

    return (
        <div className="bg-gray-900 rounded-xl shadow-lg p-4 sm:p-6">
            <div className="flex items-center space-x-3 mb-6">
                <HistoryIcon className="h-6 w-6 text-yellow-400" />
                <h2 className="text-xl font-semibold text-white">Historique des transactions</h2>
            </div>
            {/* Desktop Table */}
            <div className="hidden sm:block overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-400">
                    <thead className="text-xs text-gray-400 uppercase bg-gray-800/50">
                        <tr>
                            <th scope="col" className="px-6 py-3">ID Transaction</th>
                            <th scope="col" className="px-6 py-3">Date</th>
                            <th scope="col" className="px-6 py-3">Description</th>
                            <th scope="col" className="px-6 py-3">Montant</th>
                            <th scope="col" className="px-6 py-3">Statut</th>
                        </tr>
                    </thead>
                    <tbody>
                        {transactions.map((transaction) => (
                            <tr key={transaction.id} className="border-b border-gray-800 hover:bg-gray-800/30">
                                <th scope="row" className="px-6 py-4 font-medium text-white whitespace-nowrap">
                                    {transaction.id}
                                </th>
                                <td className="px-6 py-4">{transaction.date}</td>
                                <td className="px-6 py-4">{transaction.description}</td>
                                <td className="px-6 py-4">€{transaction.amount.toFixed(2)}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusStyles[transaction.status]}`}>
                                        {getStatusText(transaction.status)}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {/* Mobile Cards */}
             <div className="sm:hidden grid grid-cols-1 gap-4">
                {transactions.map((transaction) => (
                    <div key={transaction.id} className="bg-gray-800 rounded-lg p-4 shadow-md">
                        <div className="flex justify-between items-start">
                             <div>
                                <h3 className="font-semibold text-white">{transaction.description}</h3>
                                <p className="text-sm text-yellow-400 font-bold">€{transaction.amount.toFixed(2)}</p>
                             </div>
                             <span className={`px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${statusStyles[transaction.status]}`}>
                                {getStatusText(transaction.status)}
                             </span>
                        </div>
                        <div className="mt-4 pt-4 border-t border-gray-700 text-xs text-gray-400 flex justify-between">
                            <span>{transaction.id}</span>
                            <span>{transaction.date}</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default TransactionHistoryView;
