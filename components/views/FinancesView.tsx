import React, { useState, useMemo } from 'react';
import { User } from '../../types';
import PerformanceChart from './PerformanceChart';
import { BanknoteIcon } from '../icons/Icons';

interface FinancesViewProps {
    user: User;
}

const FinancesView: React.FC<FinancesViewProps> = ({ user }) => {
    const [filterPeriod, setFilterPeriod] = useState('30days'); // 'today', '7days', '30days', or month index '0'-'11'

    const allEarnings = useMemo(() => {
        return (user.salesHistory || [])
            .map(sale => ({
                date: new Date(sale.date),
                amount: sale.earning,
            }))
            .sort((a, b) => a.date.getTime() - b.date.getTime());
    }, [user.salesHistory]);

    const { chartData, totalBalance } = useMemo(() => {
        const now = new Date();
        let filteredEarnings: { date: Date; amount: number }[] = [];

        switch (filterPeriod) {
            case 'today': {
                const today = now.toISOString().split('T')[0];
                filteredEarnings = allEarnings.filter(e => e.date.toISOString().split('T')[0] === today);
                break;
            }
            case '7days': {
                const sevenDaysAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7);
                filteredEarnings = allEarnings.filter(e => e.date >= sevenDaysAgo);
                break;
            }
            case '30days': {
                const thirtyDaysAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 30);
                filteredEarnings = allEarnings.filter(e => e.date >= thirtyDaysAgo);
                break;
            }
            default: { // Monthly filter
                const monthIndex = parseInt(filterPeriod, 10);
                if (!isNaN(monthIndex)) {
                    filteredEarnings = allEarnings.filter(e => e.date.getFullYear() === now.getFullYear() && e.date.getMonth() === monthIndex);
                }
                break;
            }
        }

        const total = filteredEarnings.reduce((sum, item) => sum + item.amount, 0);

        const dailyData = new Map<string, number>();
        filteredEarnings.forEach(({ date, amount }) => {
            const day = date.toISOString().split('T')[0];
            dailyData.set(day, (dailyData.get(day) || 0) + amount);
        });

        const dataForChart = Array.from(dailyData.entries())
            .map(([date, amount]) => ({ date, amount }))
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

        return { chartData: dataForChart, totalBalance: total };
    }, [allEarnings, filterPeriod]);

    const monthOptions = [
        "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
        "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"
    ].map((month, index) => ({ label: month, value: String(index) }))
     .filter(m => new Date().getMonth() >= parseInt(m.value));

    const FilterButton: React.FC<{period: string, label: string}> = ({ period, label }) => (
        <button
            onClick={() => setFilterPeriod(period)}
            className={`px-3 py-1.5 text-sm font-semibold rounded-lg transition-colors ${filterPeriod === period ? 'bg-yellow-500 text-gray-900' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}`}>
            {label}
        </button>
    );

    return (
        <div className="space-y-6">
            <div className="bg-gray-900 rounded-xl shadow-lg p-4 sm:p-6">
                <div className="flex items-center space-x-3 mb-4">
                    <BanknoteIcon className="h-6 w-6 text-yellow-400" />
                    <h2 className="text-xl font-semibold text-white">Performances Financières</h2>
                </div>

                <div className="mb-6 p-4 bg-gray-900/50 rounded-lg border border-gray-800">
                    <div className="flex flex-wrap items-center gap-4">
                         <div className="flex items-center gap-2">
                             <FilterButton period="today" label="Aujourd'hui" />
                             <FilterButton period="7days" label="7 derniers jours" />
                             <FilterButton period="30days" label="30 derniers jours" />
                        </div>
                        <select
                            value={filterPeriod}
                            onChange={(e) => setFilterPeriod(e.target.value)}
                            className="bg-gray-800 text-white rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-yellow-500">
                             <option disabled>-- Choisir un mois --</option>
                            {monthOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)} 
                        </select>
                    </div>
                </div>

                 <div className="bg-gray-800 p-6 rounded-lg mb-6">
                    <h3 className="text-lg font-semibold text-white">Solde pour la période</h3>
                    <p className="text-4xl font-bold text-yellow-400 mt-2">${totalBalance.toFixed(2)}</p>
                </div>

                <div className="h-80">
                    {chartData.length > 0 ? (
                        <PerformanceChart data={chartData} />
                    ) : (
                        <div className="flex items-center justify-center h-full text-gray-500">
                            Aucune donnée pour la période sélectionnée.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default FinancesView;
