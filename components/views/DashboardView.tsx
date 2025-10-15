import React, { useMemo, useState } from 'react';
import { User, SalesDataPoint } from '../../types';
import SalesChart from './SalesChart';
import { UsersIcon, BanknoteIcon, TagIcon, ChartBarIcon } from '../icons/Icons';

interface DashboardViewProps {
  user: User;
  users: User[];
}

type ChartMetric = 'revenue' | 'creators' | 'balance' | 'monthlyBenefit' | 'totalBenefit';

const StatCard: React.FC<{ title: string; value: string; icon: React.ReactNode }> = ({ title, value, icon }) => (
  <div className="bg-gray-900 p-4 sm:p-6 rounded-xl flex items-center space-x-4">
    <div className="bg-gray-800 p-3 rounded-lg">
      {icon}
    </div>
    <div>
      <p className="text-sm text-gray-400">{title}</p>
      <p className="text-2xl font-bold text-white">{value}</p>
    </div>
  </div>
);

const generateSimulatedData = (period: 'daily' | 'monthly', metric: ChartMetric, baseUsers: User[]): SalesDataPoint[] => {
    const data: SalesDataPoint[] = [];
    const today = new Date();
    const numPoints = period === 'daily' ? 30 : 6;
    const creators = baseUsers.filter(u => u.role === 'user');

    for (let i = numPoints - 1; i >= 0; i--) {
        const date = period === 'daily'
            ? new Date(today.getFullYear(), today.getMonth(), today.getDate() - i)
            : new Date(today.getFullYear(), today.getMonth() - i, 1);

        let value = 0;
        switch (metric) {
            case 'creators':
                value = creators.length + Math.floor(Math.random() * (numPoints - i) / 3);
                break;
            case 'balance':
                value = creators.reduce((acc, u) => acc + u.balance, 0) * (0.8 + Math.random() * 0.4);
                break;
            case 'monthlyBenefit':
                value = (creators.reduce((acc, u) => acc + u.balance, 0) * 0.15) * (0.7 + Math.random() * 0.6);
                break;
            case 'totalBenefit':
                 value = (creators.reduce((acc, u) => acc + u.contentSales.reduce((sAcc, s) => sAcc + s.revenue, 0), 0) * 0.15) * (0.8 + Math.random() * 0.25);
                break;
            case 'revenue':
                 value = creators.reduce((acc, u) => acc + u.contentSales.reduce((sAcc, s) => sAcc + s.revenue, 0), 0) * (0.8 + Math.random() * 0.25);
                 break;
        }

        data.push({
            date: date.toISOString().split('T')[0],
            sales: Math.max(0, Math.round(value)),
        });
    }
    return data;
};


const DashboardView: React.FC<DashboardViewProps> = ({ user, users }) => {
  const [chartView, setChartView] = useState<'daily' | 'monthly'>('daily');
  const [chartMetric, setChartMetric] = useState<ChartMetric>('revenue');

  if (user.role === 'admin') {
    const creators = users.filter(u => u.role === 'user');
    const totalCreatorBalance = creators.reduce((acc, u) => acc + u.balance, 0);
    const totalPlatformRevenue = creators.reduce((acc, u) => acc + u.contentSales.reduce((saleAcc, sale) => saleAcc + sale.revenue, 0), 0);
    const monthlyBenefit = totalCreatorBalance * 0.15;
    
    const chartData = useMemo(() => {
        return generateSimulatedData(chartView, chartMetric, users);
    }, [chartView, chartMetric, users]);

    const metricLabels: Record<ChartMetric, string> = {
        revenue: "Revenu total créateurs",
        creators: "Nombre de créateurs",
        balance: "Solde créateurs (mois)",
        monthlyBenefit: "C.A du mois",
        totalBenefit: "Gains total plateforme"
    };

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-2xl font-semibold text-white">Tableau de bord Administrateur</h2>
                <p className="text-gray-400 mt-1">Vue d'ensemble de la plateforme.</p>
            </div>
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                 <StatCard 
                  title="Nombre de créateurs"
                  value={creators.length.toString()}
                  icon={<UsersIcon className="h-6 w-6 text-blue-400" />}
                />
                <StatCard 
                  title="Solde total du mois des créateurs"
                  value={`€${totalCreatorBalance.toFixed(2)}`}
                  icon={<BanknoteIcon className="h-6 w-6 text-yellow-400" />}
                />
                 <StatCard 
                  title="C.A du mois (15%)"
                  value={`€${monthlyBenefit.toFixed(2)}`}
                  icon={<BanknoteIcon className="h-6 w-6 text-teal-400" />}
                />
                <StatCard 
                  title="Revenu total des créateurs depuis la création"
                  value={`€${totalPlatformRevenue.toFixed(2)}`}
                  icon={<BanknoteIcon className="h-6 w-6 text-green-400" />}
                />
                <StatCard 
                  title="Gains total de la plateforme"
                  value={`€${(totalPlatformRevenue * 0.15).toFixed(2)}`}
                  icon={<BanknoteIcon className="h-6 w-6 text-purple-400" />}
                />
            </div>

            <div className="bg-gray-900 rounded-xl shadow-lg p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
                    <div className="flex items-center space-x-3">
                         <ChartBarIcon className="h-6 w-6 text-yellow-400"/>
                         <h3 className="text-xl font-semibold text-white">Évolution des chiffres</h3>
                    </div>
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
                        <select
                            value={chartMetric}
                            onChange={(e) => setChartMetric(e.target.value as ChartMetric)}
                            className="px-3 py-1.5 border border-gray-700 bg-black text-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-500 text-sm w-full"
                        >
                            <option value="revenue">Revenu total créateurs</option>
                            <option value="creators">Nombre de créateurs</option>
                            <option value="balance">Solde créateurs (mois)</option>
                            <option value="monthlyBenefit">C.A du mois</option>
                            <option value="totalBenefit">Gains total plateforme</option>
                        </select>
                        <div className="flex items-center space-x-2 bg-gray-800 p-1 rounded-lg w-full sm:w-auto">
                            <button onClick={() => setChartView('daily')} className={`px-3 py-1 text-sm font-medium rounded-md w-1/2 sm:w-auto ${chartView === 'daily' ? 'bg-yellow-500 text-gray-900' : 'text-gray-400 hover:bg-gray-700'}`}>
                                30 jours
                            </button>
                            <button onClick={() => setChartView('monthly')} className={`px-3 py-1 text-sm font-medium rounded-md w-1/2 sm:w-auto ${chartView === 'monthly' ? 'bg-yellow-500 text-gray-900' : 'text-gray-400 hover:bg-gray-700'}`}>
                                6 mois
                            </button>
                        </div>
                    </div>
                </div>
                 <p className="text-sm text-gray-400 mb-2">Affichage de : <span className="font-semibold text-yellow-400">{metricLabels[chartMetric]}</span></p>
                <div style={{ height: '300px' }}>
                    <SalesChart data={chartData} timePeriod={chartView} />
                </div>
            </div>
        </div>
    );
  }

  // User View
  const totalSales = user.contentSales.reduce((acc, sale) => acc + sale.sales, 0);
  const totalRevenue = user.contentSales.reduce((acc, sale) => acc + sale.revenue, 0);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-semibold text-white">{`Bonjour, ${user.name} !`}</h2>
        <p className="text-gray-400 mt-1">Voici un résumé de votre activité.</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard 
          title="Solde actuel"
          value={`€${user.balance.toFixed(2)}`}
          icon={<BanknoteIcon className="h-6 w-6 text-yellow-400" />}
        />
        <StatCard 
          title="Ventes totales (unités)"
          value={totalSales.toString()}
          icon={<TagIcon className="h-6 w-6 text-green-400" />}
        />
        <StatCard 
          title="Revenu total"
          value={`€${totalRevenue.toFixed(2)}`}
          icon={<BanknoteIcon className="h-6 w-6 text-blue-400" />}
        />
      </div>

      <div className="bg-gray-900 rounded-xl shadow-lg p-4 sm:p-6">
        <h3 className="text-xl font-semibold text-white mb-4">Ventes des 30 derniers jours</h3>
        <div style={{ height: '250px' }}>
            <SalesChart data={user.salesHistory} />
        </div>
      </div>
      
      <div className="bg-gray-900 rounded-xl shadow-lg p-4 sm:p-6">
        <h3 className="text-xl font-semibold text-white mb-4">Ventes par contenu</h3>
        {/* Desktop Table */}
        <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-400">
                <thead className="text-xs text-gray-400 uppercase bg-gray-800/50">
                    <tr>
                        <th scope="col" className="px-6 py-3">Titre</th>
                        <th scope="col" className="px-6 py-3">Catégorie</th>
                        <th scope="col" className="px-6 py-3">Ventes</th>
                        <th scope="col" className="px-6 py-3">Revenu</th>
                    </tr>
                </thead>
                <tbody>
                    {user.contentSales.map((sale) => (
                        <tr key={sale.id} className="border-b border-gray-800 hover:bg-gray-800/30">
                            <th scope="row" className="px-6 py-4 font-medium text-white whitespace-nowrap">
                                {sale.title}
                            </th>
                            <td className="px-6 py-4">{sale.category}</td>
                            <td className="px-6 py-4">{sale.sales}</td>
                            <td className="px-6 py-4">€{sale.revenue.toFixed(2)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
        {/* Mobile Cards */}
        <div className="sm:hidden grid grid-cols-1 gap-4">
            {user.contentSales.map((sale) => (
                <div key={sale.id} className="bg-gray-800 rounded-lg p-4 shadow-md">
                    <h4 className="font-semibold text-white">{sale.title}</h4>
                    <p className="text-sm text-gray-400">{sale.category}</p>
                    <div className="mt-4 pt-4 border-t border-gray-700 grid grid-cols-2 gap-4 text-sm">
                        <div>
                            <p className="text-gray-500">Ventes</p>
                            <p className="text-gray-300 font-medium">{sale.sales}</p>
                        </div>
                        <div>
                            <p className="text-gray-500">Revenu</p>
                            <p className="text-gray-300 font-medium">€{sale.revenue.toFixed(2)}</p>
                        </div>
                    </div>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default DashboardView;
