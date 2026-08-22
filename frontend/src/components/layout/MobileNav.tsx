import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Map, PlusCircle, Building2, User } from 'lucide-react';
import { cn } from '../../lib/utils';

export const MobileNav: React.FC = () => {
  const items = [
    { to: '/', label: 'Home', icon: LayoutDashboard },
    { to: '/trips', label: 'My Trips', icon: Map },
    { to: '/trips/create', label: 'Plan', icon: PlusCircle, isCta: true },
    { to: '/explore/cities', label: 'Explore', icon: Building2 },
    { to: '/profile', label: 'Profile', icon: User },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 flex h-16 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden px-2 items-center justify-around">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              cn(
                "flex flex-col items-center justify-center gap-1 text-[10px] font-semibold py-1 px-3 rounded-xl transition-all",
                item.isCta
                  ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/30 p-2.5 -translate-y-2 rounded-2xl"
                  : isActive
                  ? "text-emerald-600"
                  : "text-slate-500 hover:text-slate-900"
              )
            }
          >
            <Icon className={cn("h-5 w-5", item.isCta && "h-6 w-6")} />
            {!item.isCta && <span>{item.label}</span>}
          </NavLink>
        );
      })}
    </div>
  );
};
