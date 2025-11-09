import React, { useState, useEffect } from 'react';
import { functions } from '../../firebaseConfig'; // Adjust the import path as needed
import { httpsCallable } from 'firebase/functions';
import { ChartBarIcon, BanknoteIcon, CreditCardIcon, TrendingUpIcon, UsersIcon } from '../icons/Icons';
import SalesChart from './SalesChart';
import { User } from '../../types'; // Import the User type

const adminDashboardStats = httpsCallable(functions, 'adminDashboardStats');
const salesChartData = httpsCallable(functions, 'salesChartData');

interface DashboardViewProps {
  user: User;
  users: User[];
}

const DashboardView: React.FC<DashboardViewProps> = ({ user, users }) => {
  const [stats, setStats] = useState<any>(null);
  const [chartData, setChartData] = useState<any[]>([]);
  const [chartFilter, setChartFilter] = useState<string>('30days');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const result = await adminDashboardStats();
        setStats(result.data);
      } catch (error) {
        console.error("Error fetching admin stats:", error);
      }
    };

    fetchStats();
  }, []);

  useEffect(() => {
    const fetchChartData = async () => {
      try {
        const result = await salesChartData({ filter: chartFilter });
        setChartData(result.data as any[]);
      } catch (error) {
        console.error("Error fetching chart data:", error);
      }
    };

    fetchChartData();
  }, [chartFilter]);

  const displayStats = [
    { name: "Nombre total d'utilisateurs", value: stats?.totalUsers || 0, icon: UsersIcon },
    { name: "Solde du mois (Plateforme)", value: `$${(stats?.platformBalance || 0).toFixed(2)}`, icon: BanknoteIcon },
    { name: "Ventes totales (unités)", value: stats?.totalSales || 0, icon: TrendingUpIcon },
    { name: "Revenu total", value: `$${(stats?.totalRevenue || 0).toFixed(2)}`, icon: CreditCardIcon },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Bienvenue, {user.name}!</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {displayStats.map((stat, index) => (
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
        <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
                <ChartBarIcon className="h-6 w-6 text-yellow-400" />
                <h2 className="text-xl font-semibold text-white">Ventes et revenus</h2>
            </div>
            <select
                value={chartFilter}
                onChange={(e) => setChartFilter(e.target.value)}
                className="bg-gray-800 text-white rounded-md px-3 py-1">
                <option value="7days">7 derniers jours</option>
                <option value="30days">30 derniers jours</option>
                <option value="0">Janvier</option>
                <option value="1">Février</option>
                <option value="2">Mars</option>
                <option value="3">Avril</option>
                <option value="4">Mai</option>
                <option value="5">Juin</option>
                <option value="6">Juillet</option>
                <option value="7">Août</option>
                <option value="8">Septembre</option>
                <option value="9">Octobre</option>
                <option value="10">Novembre</option>
                <option value="11">Décembre</option>
            </select>
        </div>
        <div className="h-56 sm:h-64">
          {chartData.length > 0 ? (
            <SalesChart data={chartData} />
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500">
              Pas de données de ventes disponibles.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardView;
