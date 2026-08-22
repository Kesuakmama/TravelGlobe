import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Compass, Plus, Sparkles, User, LogOut, ShieldAlert, Globe } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button';

export const Navbar: React.FC = () => {
  const { user, logout, demoLogin } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200/80 bg-white/80 px-4 sm:px-8 backdrop-blur-md">
      {/* Brand logo for mobile (sidebar hidden on mobile) */}
      <div className="flex items-center gap-3 md:hidden">
        <Link to="/" className="flex items-center gap-2 font-bold text-lg text-slate-900">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-md shadow-emerald-600/30">
            <Compass className="h-5 w-5" />
          </div>
          <span className="bg-gradient-to-r from-emerald-600 to-teal-700 bg-clip-text text-transparent">
            GlobeTrotter
          </span>
        </Link>
      </div>

      {/* Global quick actions */}
      <div className="hidden md:flex items-center gap-3">
        <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 flex items-center gap-1.5 shadow-sm">
          <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
          Personalized Travel Planner
        </span>
      </div>

      {/* Right controls: Demo Switcher + Profile / Auth */}
      <div className="flex items-center gap-3">
        {user ? (
          <>
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate('/trips/create')}
              className="hidden sm:flex"
            >
              <Plus className="h-4 w-4" />
              Plan New Trip
            </Button>

            {/* Quick Demo Persona Dropdown */}
            <div className="relative group">
              <button className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/80 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors">
                <img
                  src={user.profileImage || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
                  alt={user.name}
                  className="h-6 w-6 rounded-full object-cover ring-1 ring-emerald-500"
                />
                <span className="hidden lg:inline">{user.name.split(' ')[0]}</span>
                <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded font-bold">
                  {user.role}
                </span>
              </button>

              {/* Dropdown Menu */}
              <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-100 bg-white p-2 shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 z-50">
                <div className="px-3 py-2 border-b border-slate-100">
                  <p className="text-xs font-bold text-slate-900">{user.name}</p>
                  <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                  <span className="inline-block mt-1 text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                    {user.travelStyle || 'Explorer'}
                  </span>
                </div>

                <div className="py-1">
                  <Link
                    to="/profile"
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    <User className="h-4 w-4 text-slate-400" />
                    Profile & Settings
                  </Link>

                  {user.role === 'ADMIN' && (
                    <Link
                      to="/admin"
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-purple-700 hover:bg-purple-50 transition-colors"
                    >
                      <ShieldAlert className="h-4 w-4 text-purple-500" />
                      Admin Dashboard
                    </Link>
                  )}
                </div>

                {/* Switch Demo Persona */}
                <div className="border-t border-slate-100 pt-1">
                  <p className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Switch Demo Account
                  </p>
                  <button
                    onClick={() => demoLogin('alex')}
                    className="w-full text-left flex items-center justify-between rounded-lg px-3 py-1.5 text-xs text-slate-600 hover:bg-emerald-50 hover:text-emerald-800 transition-colors"
                  >
                    <span>Alex (Adventurer)</span>
                    <span className="text-[10px] text-slate-400">User</span>
                  </button>
                  <button
                    onClick={() => demoLogin('sarah')}
                    className="w-full text-left flex items-center justify-between rounded-lg px-3 py-1.5 text-xs text-slate-600 hover:bg-emerald-50 hover:text-emerald-800 transition-colors"
                  >
                    <span>Sarah (Luxury)</span>
                    <span className="text-[10px] text-slate-400">User</span>
                  </button>
                  <button
                    onClick={() => demoLogin('admin')}
                    className="w-full text-left flex items-center justify-between rounded-lg px-3 py-1.5 text-xs text-purple-700 hover:bg-purple-50 transition-colors font-medium"
                  >
                    <span>Admin Mode</span>
                    <span className="text-[10px] bg-purple-100 px-1 rounded">Admin</span>
                  </button>
                </div>

                <div className="border-t border-slate-100 pt-1 mt-1">
                  <button
                    onClick={logout}
                    className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => navigate('/login')}>
              Sign In
            </Button>
            <Button variant="primary" size="sm" onClick={() => navigate('/signup')}>
              Get Started
            </Button>
          </div>
        )}
      </div>
    </header>
  );
};
