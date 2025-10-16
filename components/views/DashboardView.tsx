import React from 'react';
import { User } from '../../types';
import { ChartBarIcon, BanknoteIcon, CreditCardIcon, TrendingUpIcon } from '../icons/Icons';
import SalesChart from './SalesChart';

interface DashboardViewProps {
  user: User;
}

const DashboardView: React.FC<DashboardViewProps> = ({ user }) => {

  // Ensure ALL potentially null data from the user object is handled.
  // This prevents crashes when new users have null values for these fields.
  const contentSales = user.contentSales || [];
  const salesHistory = user.salesHistory || [];
  const balance = typeof user.balance === 'number' ? user.balance : 0;

  const totalSales = contentSales.reduce((acc, sale) => acc + (sale.sales || 0), 0);
  const totalRevenue = contentSales.reduce((acc, sale) => acc + (sale.revenue || 0), 0);

  const stats = [
    { name: "Solde actuel", value: `€${balance.toFixed(2)}`, icon: BanknoteIcon },
    { name: "Ventes totales (unités)", value: totalSales, icon: TrendingUpIcon },
    { name: "Revenu total", value: `€${totalRevenue.toFixed(2)}`, icon: CreditCardIcon },
  ];

  const hasSalesData = salesHistory && salesHistory.length > 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-gray-900 rounded-xl shadow-lg p-5 flex items-center space-x-4">
            <div className="flex-shrink-0">
              <stat.icon className="h-8 w-8 text-yellow-400" />
            </div>
            <div>
              <div className="text-sm font-medium text-gray-400">{stat.name}</div>
              <div className="text-2xl font-bold text-white">{stat.value}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-gray-900 rounded-xl shadow-lg p-4 sm:p-6">
        <div className="flex items-center space-x-3 mb-4">
          <ChartBarIcon className="h-6 w-6 text-yellow-400" />
          <h2 className="text-xl font-semibold text-white">Ventes des 30 derniers jours</h2>
        </div>
        <div className="h-56 sm:h-64">
          {hasSalesData ? (
            <SalesChart data={salesHistory} />
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500">
              Pas de données de ventes disponibles.
            </div>
          )}
        </div>
      </div>

      <div className="bg-gray-900 rounded-xl shadow-lg p-4 sm:p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Ventes par contenu</h3>
        <div className="overflow-x-auto">
          {contentSales.length > 0 ? (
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
                {contentSales.map((sale) => (
                  <tr key={sale.id} className="border-b border-gray-800 hover:bg-gray-800/30">
                    <td className="px-6 py-4 font-medium text-white">{sale.title || 'N/A'}</td>
                    <td className="px-6 py-4">{sale.category || 'N/A'}</td>
                    <td className="px-6 py-4">{sale.sales || 0}</td>
                    <td className="px-6 py-4">€{(sale.revenue || 0).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500 py-10">
              Aucune vente de contenu pour le moment.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardView;
