import React, { useMemo, useState } from 'react';
import { Transaction, Sale } from '../../types';
import { HistoryIcon } from '../icons/Icons';

const statusStyles = {
    completed: 'bg-green-500/20 text-green-400',
    pending: 'bg-amber-500/20 text-amber-400',
    failed: 'bg-red-500/20 text-red-400',
};

interface DisplayTransaction {
    id: string;
    date: string;
    description: string;
    amount: number;
    status: 'completed' | 'pending' | 'failed';
    type: 'Vente' | 'Transaction';
}

interface TransactionHistoryViewProps {
    transactions: Transaction[];
    salesHistory: Sale[];
}

const TransactionHistoryView: React.FC<TransactionHistoryViewProps> = ({ transactions, salesHistory }) => {
    const [filterPeriod, setFilterPeriod] = useState('all'); // all, 7days, 30days, lastMonth
    const [searchDate, setSearchDate] = useState('');

    const combinedHistory = useMemo(() => {
        const mappedSales: DisplayTransaction[] = (salesHistory || []).map(sale => ({
            id: sale.id,
            date: sale.date,
            description: `Vente: ${sale.contentTitle}`,
            amount: sale.earning,
            status: 'completed',
            type: 'Vente',
        }));

        const mappedTransactions: DisplayTransaction[] = (transactions || []).map(trans => ({
            ...trans,
            type: 'Transaction',
        }));

        return [...mappedSales, ...mappedTransactions]
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [transactions, salesHistory]);

    const filteredHistory = useMemo(() => {
        let history = combinedHistory;
        const now = new Date();

        if (searchDate) {
            history = history.filter(item => item.date.startsWith(searchDate));
        } else {
            switch (filterPeriod) {
                case '7days': {
                    const sevenDaysAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7);
                    history = history.filter(item => new Date(item.date) >= sevenDaysAgo);
                    break;
                }
                case '30days': {
                    const thirtyDaysAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 30);
                    history = history.filter(item => new Date(item.date) >= thirtyDaysAgo);
                    break;
                }
                case 'lastMonth': {
                    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
                    const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
                    history = history.filter(item => {
                        const itemDate = new Date(item.date);
                        return itemDate >= lastMonth && itemDate < startOfThisMonth;
                    });
                    break;
                }
                default: break;
            }
        }
        return history;
    }, [combinedHistory, filterPeriod, searchDate]);

    const handleFilterClick = (period: string) => {
        setSearchDate('');
        setFilterPeriod(period);
    };
    
    const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFilterPeriod('all');
        setSearchDate(e.target.value);
    };

    const resetFilters = () => {
        setFilterPeriod('all');
        setSearchDate('');
    };

    const getStatusText = (status: 'completed' | 'pending' | 'failed') => {
        switch (status) {
            case 'completed': return "Complété";
            case 'pending': return "En attente";
            case 'failed': return "Échoué";
        }
    };

    const FilterButton: React.FC<{period: string, label: string}> = ({ period, label }) => (
        <button 
            onClick={() => handleFilterClick(period)}
            className={`px-3 py-1.5 text-sm font-semibold rounded-lg transition-colors ${filterPeriod === period && !searchDate ? 'bg-yellow-500 text-gray-900' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}`}>
            {label}
        </button>
    );

    return (
        <div className="bg-gray-900 rounded-xl shadow-lg p-4 sm:p-6">
            <div className="flex items-center space-x-3 mb-4">
                <HistoryIcon className="h-6 w-6 text-yellow-400" />
                <h2 className="text-xl font-semibold text-white">Historique des transactions</h2>
            </div>

            <div className="mb-6 p-4 bg-gray-900/50 rounded-lg border border-gray-800">
                <div className="flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-2">
                        <FilterButton period="all" label="Tout"/>
                        <FilterButton period="7days" label="7 derniers jours"/>
                        <FilterButton period="30days" label="30 derniers jours"/>
                        <FilterButton period="lastMonth" label="Mois dernier"/>
                    </div>
                    <div className="flex items-center gap-2">
                        <input 
                            type="date" 
                            value={searchDate}
                            onChange={handleDateChange}
                            className="px-3 py-1.5 text-sm h-[34px] border border-gray-700 bg-black rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500 disabled:bg-gray-800"
                        />
                        <button onClick={resetFilters} className="px-3 py-1.5 text-sm h-[34px] font-semibold rounded-lg bg-gray-700 text-gray-300 hover:bg-gray-600">Réinitialiser</button>
                    </div>
                </div>
            </div>

            {filteredHistory.length === 0 ? (
                <p className="text-center text-gray-400 py-8">Aucune transaction pour la période sélectionnée.</p>
            ) : (
                <>
                    {/* Desktop Table */}
                    <div className="hidden sm:block overflow-x-auto">
                        <table className="w-full text-sm text-left text-gray-400">
                            <thead className="text-xs text-gray-400 uppercase bg-gray-800/50">
                                <tr>
                                    <th scope="col" className="px-6 py-3">ID</th>
                                    <th scope="col" className="px-6 py-3">Date</th>
                                    <th scope="col" className="px-6 py-3">Description</th>
                                    <th scope="col" className="px-6 py-3">Type</th>
                                    <th scope="col" className="px-6 py-3 text-right">Montant</th>
                                    <th scope="col" className="px-6 py-3 text-center">Statut</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredHistory.map((item) => (
                                    <tr key={item.id} className="border-b border-gray-800 hover:bg-gray-800/30">
                                        <th scope="row" className="px-6 py-4 font-medium text-gray-300 whitespace-nowrap truncate" title={item.id}>
                                            {item.id.substring(0, 8)}...
                                        </th>
                                        <td className="px-6 py-4 whitespace-nowrap">{new Date(item.date).toLocaleDateString()}</td>
                                        <td className="px-6 py-4">{item.description}</td>
                                        <td className="px-6 py-4">
                                            <span className={`text-xs font-semibold px-2 py-1 rounded-full ${item.type === 'Vente' ? 'bg-blue-500/20 text-blue-300' : 'bg-purple-500/20 text-purple-300'}`}>
                                                {item.type}
                                            </span>
                                        </td>
                                        <td className={`px-6 py-4 text-right font-semibold ${item.type === 'Vente' ? 'text-green-400' : 'text-yellow-400'}`}>
                                            ${item.amount.toFixed(2)}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusStyles[item.status]}`}>
                                                {getStatusText(item.status)}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {/* Mobile Cards */}
                    <div className="sm:hidden grid grid-cols-1 gap-4">
                        {filteredHistory.map((item) => (
                            <div key={item.id} className="bg-gray-800 rounded-lg p-4 shadow-md">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="font-semibold text-white">{item.description}</h3>
                                        <p className={`text-lg font-bold mt-1 ${item.type === 'Vente' ? 'text-green-400' : 'text-yellow-400'}`}>
                                            ${item.amount.toFixed(2)}
                                        </p>
                                    </div>
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${statusStyles[item.status]}`}>
                                        {getStatusText(item.status)}
                                    </span>
                                </div>
                                <div className="mt-4 pt-4 border-t border-gray-700 text-xs text-gray-400 flex justify-between items-center">
                                    <span className={`text-xs font-semibold px-2 py-1 rounded-full ${item.type === 'Vente' ? 'bg-blue-500/20 text-blue-300' : 'bg-purple-500/20 text-purple-300'}`}>
                                        {item.type}
                                    </span>
                                    <span>{new Date(item.date).toLocaleDateString()}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
};

export default TransactionHistoryView;
