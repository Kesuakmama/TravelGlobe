import React from 'react';
import { getAdminAnalytics } from '../../services/db';
import {
  Users,
  Map,
  TrendingUp,
  Award,
  ShieldCheck,
  BarChart2,
  Calendar,
  Sparkles,
  UserCheck,
} from 'lucide-react';

export const AdminAnalyticsView: React.FC = () => {
  const analytics = getAdminAnalytics();

  return (
    <div className="space-y-8 animate-fadeIn pb-16">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-amber-950/80 via-slate-900 to-navy-950 p-6 rounded-3xl border border-amber-500/30">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold mb-2">
            <ShieldCheck className="w-4 h-4" /> Platform Admin Portal
          </span>
          <h1 className="text-2xl font-extrabold text-white">System Analytics & Management</h1>
          <p className="text-xs text-slate-300">
            Real-time platform metrics, user registrations, and destination trends
          </p>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Total Registered Users</span>
            <Users className="w-4 h-4 text-brand-400" />
          </div>
          <p className="text-3xl font-extrabold text-white">{analytics.totalUsers.toLocaleString()}</p>
          <span className="text-[10px] text-emerald-400 font-bold">+18.4% growth this month</span>
        </div>

        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Total Trips Created</span>
            <Map className="w-4 h-4 text-sky-400" />
          </div>
          <p className="text-3xl font-extrabold text-sky-300">{analytics.totalTrips.toLocaleString()}</p>
          <span className="text-[10px] text-slate-400">Across 10 global regions</span>
        </div>

        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Created This Month</span>
            <Calendar className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-3xl font-extrabold text-amber-300">{analytics.tripsCreatedThisMonth}</p>
          <span className="text-[10px] text-emerald-400 font-bold">Peak vacation season</span>
        </div>

        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
            <span>Monthly Active Users</span>
            <UserCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-3xl font-extrabold text-emerald-400">{analytics.activeUsersMonthly}</p>
          <span className="text-[10px] text-slate-400">62% engagement rate</span>
        </div>
      </div>

      {/* Popular Cities & Activities Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Destinations */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400" /> Top Destinations Ranking
          </h2>

          <div className="space-y-3">
            {analytics.topDestinations.map((dest, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/60 text-xs"
              >
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-xl bg-amber-500/20 text-amber-300 font-extrabold flex items-center justify-center">
                    #{idx + 1}
                  </span>
                  <div>
                    <h4 className="font-bold text-slate-100">{dest.name}</h4>
                    <span className="text-[11px] text-slate-400">{dest.country}</span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="font-extrabold text-brand-300 block">{dest.tripCount} Trips</span>
                  <span className="text-[10px] text-emerald-400 font-bold">{dest.growth} YoY</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Popular Activities */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-400" /> Most Added Activities
          </h2>

          <div className="space-y-3">
            {analytics.popularActivities.map((act, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/60 text-xs"
              >
                <div>
                  <h4 className="font-bold text-slate-100">{act.name}</h4>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-700 text-sky-300">
                    {act.category}
                  </span>
                </div>

                <span className="font-extrabold text-emerald-400">{act.addCount} Additions</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* User Management Table */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <h2 className="text-lg font-bold text-slate-100">Recent Registered Users</h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-800/80 text-slate-400 font-bold uppercase tracking-wider">
              <tr>
                <th className="p-3.5 rounded-l-xl">User</th>
                <th className="p-3.5">Role</th>
                <th className="p-3.5">Language / Currency</th>
                <th className="p-3.5 rounded-r-xl">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {analytics.recentUsers.map((u) => (
                <tr key={u.id}>
                  <td className="p-3.5 flex items-center gap-3">
                    <img src={u.profileImage} alt={u.name} className="w-8 h-8 rounded-full object-cover" />
                    <div>
                      <span className="font-bold text-slate-100 block">{u.name}</span>
                      <span className="text-[10px] text-slate-400">{u.email}</span>
                    </div>
                  </td>
                  <td className="p-3.5">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${u.role === 'admin' ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-700 text-slate-300'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="p-3.5 text-slate-400">{u.language} • {u.currency}</td>
                  <td className="p-3.5 text-slate-400">{new Date(u.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
