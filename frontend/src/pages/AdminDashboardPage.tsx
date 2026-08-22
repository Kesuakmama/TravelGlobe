import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Button } from '../components/ui/Button';
import { formatDate } from '../lib/utils';
import {
  Users,
  Map,
  Building2,
  Sparkles,
  ShieldCheck,
  Star,
  Activity as ActIcon,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export const AdminDashboardPage: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAdminStats();
  }, []);

  const loadAdminStats = async () => {
    try {
      setLoading(true);
      const res = await api.getAdminStats();
      setStats(res.stats);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !stats) {
    return (
      <div className="py-24 text-center">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-purple-600 border-r-transparent"></div>
        <p className="mt-2 text-xs font-semibold text-slate-500">Loading admin metrics...</p>
      </div>
    );
  }

  const cityChartData = (stats.popularCities || []).map((c: any) => ({
    name: c.name,
    popularity: c.popularity,
    stopsCount: c._count?.tripStops || 0,
  }));

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-purple-600" />
            <h1 className="text-2xl font-black text-slate-900">Admin Control Center</h1>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">Platform engagement, global catalogs, and registered travelers.</p>
        </div>
        <span className="text-xs font-bold bg-purple-100 text-purple-800 px-3 py-1 rounded-full">
          Superadmin Mode
        </span>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Users</span>
            <Users className="h-4 w-4 text-purple-600" />
          </div>
          <p className="text-3xl font-black text-slate-900 mt-2">{stats.totalUsers}</p>
          <p className="text-xs text-slate-500 mt-0.5">Active accounts</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Trips</span>
            <Map className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="text-3xl font-black text-slate-900 mt-2">{stats.totalTrips}</p>
          <p className="text-xs text-slate-500 mt-0.5">Itineraries created</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Global Cities</span>
            <Building2 className="h-4 w-4 text-blue-600" />
          </div>
          <p className="text-3xl font-black text-slate-900 mt-2">{stats.totalCities}</p>
          <p className="text-xs text-slate-500 mt-0.5">Active destinations</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Activities</span>
            <Sparkles className="h-4 w-4 text-amber-600" />
          </div>
          <p className="text-3xl font-black text-slate-900 mt-2">{stats.totalActivities}</p>
          <p className="text-xs text-slate-500 mt-0.5">Curated experiences</p>
        </div>
      </div>

      {/* Chart: Popular Cities */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-base font-bold text-slate-900 mb-1">Top Cities Added to User Itineraries</h3>
        <p className="text-xs text-slate-500 mb-4">Trip stops frequency across global destinations.</p>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={cityChartData}>
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip
                contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }}
              />
              <Bar dataKey="stopsCount" name="Times Added to Trips" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* User Management Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-slate-900">User Management</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 font-bold uppercase tracking-wider">
              <tr>
                <th className="p-3">User</th>
                <th className="p-3">Email</th>
                <th className="p-3">Role</th>
                <th className="p-3">Travel Style</th>
                <th className="p-3">Trips Created</th>
                <th className="p-3">Joined Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {stats.recentUsers?.map((u: any) => (
                <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="p-3 font-bold text-slate-900">{u.name}</td>
                  <td className="p-3">{u.email}</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                      u.role === 'ADMIN' ? 'bg-purple-100 text-purple-800' : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="p-3">{u.travelStyle || 'Explorer'}</td>
                  <td className="p-3 font-bold">{u._count?.trips || 0}</td>
                  <td className="p-3 text-slate-400">{formatDate(u.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
