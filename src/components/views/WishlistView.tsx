import React from 'react';
import { useTripContext } from '../../context/TripContext';
import { Heart, Plus, Sparkles, MapPin, Trash2, ArrowRight } from 'lucide-react';

export const WishlistView: React.FC = () => {
  const { wishlist, toggleWishlist, setActiveTab, setSearchQuery } = useTripContext();

  return (
    <div className="space-y-8 animate-fadeIn pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/80 p-6 rounded-3xl border border-slate-800">
        <div>
          <span className="text-[11px] font-bold text-rose-400 uppercase tracking-wider">
            Personal Saved Bucket List
          </span>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Heart className="w-7 h-7 text-rose-500 fill-rose-500" /> My Travel Wishlist
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            {wishlist.length} saved destinations, experiences, and hidden gems ready to be planned.
          </p>
        </div>

        <button
          onClick={() => setActiveTab('explore')}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs shadow-md"
        >
          <Plus className="w-4 h-4" /> Discover More Items
        </button>
      </div>

      {/* Wishlist Items Grid */}
      {wishlist.length === 0 ? (
        <div className="text-center py-20 bg-slate-900/40 rounded-3xl border border-slate-800 space-y-4">
          <Heart className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-lg font-bold text-slate-200">Your Wishlist is Empty</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Click the heart icon on any city card, activity, or hidden gem to save it for future trips.
          </p>
          <button
            onClick={() => setActiveTab('explore')}
            className="px-5 py-2.5 rounded-xl bg-brand-600 text-white font-bold text-xs"
          >
            Explore Cities
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlist.map((w) => {
            const item = w.item as any;
            return (
              <div
                key={w.id}
                className="group rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden shadow-xl hover:border-rose-500/50 transition-all flex flex-col justify-between"
              >
                <div className="relative h-48 overflow-hidden">
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />

                  <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-slate-900/80 text-[10px] font-bold text-rose-300 capitalize">
                    {w.type.replace('_', ' ')}
                  </span>

                  <button
                    onClick={() => toggleWishlist(item, w.type)}
                    className="absolute top-3 right-3 p-2 rounded-full bg-rose-500 text-white shadow-md"
                    title="Remove from Wishlist"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <div className="absolute bottom-3 left-3 right-3">
                    <h3 className="text-lg font-extrabold text-white">{item.name}</h3>
                    <p className="text-xs text-slate-300 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-sky-400" /> {item.country || item.cityName || 'Destination'}
                    </p>
                  </div>
                </div>

                <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                  <p className="text-xs text-slate-300 line-clamp-2">{item.description}</p>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs">
                    <span className="font-bold text-emerald-400">${item.costPerDay || item.cost || 0}</span>
                    <button
                      onClick={() => {
                        setSearchQuery(item.name);
                        setActiveTab('create-trip');
                      }}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-brand-600 to-sky-500 hover:from-brand-500 hover:to-sky-400 text-white font-bold text-xs shadow-md flex items-center gap-1"
                    >
                      <span>Plan This</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
