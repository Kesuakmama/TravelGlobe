import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Map,
  PlusCircle,
  Building2,
  Sparkles,
  User,
  ShieldCheck,
  Compass,
  Share2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../lib/utils';

export const Sidebar: React.FC = () => {
  const { user } = useAuth();

  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/trips', label: 'My Trips', icon: Map },
    { to: '/trips/create', label: 'Plan New Trip', icon: PlusCircle, highlight: true },
    { to: '/explore/cities', label: 'Explore Cities', icon: Building2 },
    { to: '/explore/activities', label: 'Explore Activities', icon: Sparkles },
    { to: '/profile', label: 'Profile & Settings', icon: User },
  ];

  return (
    <aside className="hidden md:flex h-screen w-64 flex-col border-r border-slate-200/80 bg-white sticky top-0 z-40">
      {/* Brand Header */}
      <div className="flex h-16 items-center px-6 border-b border-slate-100">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white shadow-md shadow-emerald-600/30">
            <Compass className="h-6 w-6" />
          </div>
          <div>
            <span className="text-lg font-extrabold tracking-tight bg-gradient-to-r from-emerald-600 via-teal-600 to-slate-900 bg-clip-text text-transparent">
              GlobeTrotter
            </span>
            <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
              Dream. Plan. Explore.
            </p>
          </div>
        </Link>
      </div>

      {/* Navigation links */}
      <nav className="flex-1 space-y-1.5 px-4 py-6 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Main Navigation
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                cn(
                  "group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all duration-150",
                  isActive
                    ? "bg-emerald-500 text-white shadow-sm shadow-emerald-500/30"
                    : item.highlight
                    ? "text-emerald-700 bg-emerald-50 hover:bg-emerald-100 hover:text-emerald-800"
                    : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                )
              }
            >
              <Icon className="h-4 w-4 flex-shrink-0 transition-transform group-hover:scale-110" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}

        {/* Admin Link if admin */}
        {user?.role === 'ADMIN' && (
          <div className="pt-4 mt-4 border-t border-slate-100">
            <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-purple-600">
              Administration
            </div>
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors",
                  isActive
                    ? "bg-purple-600 text-white shadow-sm"
                    : "text-purple-700 hover:bg-purple-50"
                )
              }
            >
              <ShieldCheck className="h-4 w-4" />
              <span>Admin Dashboard</span>
            </NavLink>
          </div>
        )}
      </nav>

      {/* Footer Trip Quick Pitch Card */}
      <div className="p-4 border-t border-slate-100">
        <div className="rounded-2xl bg-gradient-to-br from-emerald-500/10 via-teal-500/10 to-blue-500/10 p-3.5 border border-emerald-100/50">
          <div className="flex items-center gap-2 mb-1.5">
            <Share2 className="h-4 w-4 text-emerald-600" />
            <span className="text-xs font-bold text-slate-800">Public Sharing</span>
          </div>
          <p className="text-[11px] text-slate-600 leading-snug">
            Generate custom shareable itineraries for your friends & travel groups.
          </p>
        </div>
      </div>
    </aside>
  );
};
